sap.ui.define(
    [
        "sap/base/Log",
        "sap/ui/core/Component",
        "sap/ui/core/Core",
        "sap/ui/core/Element",
        "sap/m/Dialog",
        "sap/m/Link",
        "sap/m/MessageBox",
        "sap/fe/core/controllerextensions/SideEffects"
    ],
    function (Log, Component, Core, Element, Dialog, Link, MessageBox, SideEffects) {
        "use strict";
        const NEEDED = typeof SideEffects?.prototype?.waitForSideEffectExecutions !== "function";

        const SIDE_EFFECTS = "@com.sap.vocabularies.Common.v1.SideEffects";
        const MESSAGES = "SAP__Messages";
        const ERROR_SEVERITY = 4;
        const installed = new WeakSet();
        const messageBindings = new Map();

        function pathOf(entry) {
            return entry?.$PropertyPath ?? entry?.$NavigationPropertyPath ?? entry;
        }

        function rootPathOf(path) {
            const end = path.indexOf("/", 1);
            return end < 0 ? path : path.substring(0, end);
        }

        async function loadMessages(context) {
            const path = rootPathOf(context.getPath());
            let binding = messageBindings.get(path);
            if (binding) {
                await binding.requestRefresh("$auto");
            } else {
                binding = context.getModel().bindContext(path, undefined, { $select: MESSAGES });
                messageBindings.set(path, binding);
            }
            const data = await binding.getBoundContext().requestObject();
            return data?.[MESSAGES] || [];
        }

        function triggerSideEffects(metaModel, metaPath) {
            const annotations = metaModel.getObject(`${metaPath}/@`) || {};
            return Object.keys(annotations)
                .filter((term) => term === SIDE_EFFECTS || term.startsWith(`${SIDE_EFFECTS}#`))
                .map((term) => annotations[term])
                .filter((sideEffects) => sideEffects?.TriggerAction);
        }

        function isSource(sideEffects, property, navigation) {
            const sourceProperties = (sideEffects.SourceProperties || []).map(pathOf);
            if (!navigation) {
                return sourceProperties.includes(property);
            }
            return (
                sourceProperties.includes(`${navigation}/${property}`) ||
                (sideEffects.SourceEntities || []).map(pathOf).includes(navigation)
            );
        }

        function targetsOf(sideEffects) {
            const targets = [
                ...(sideEffects.TargetProperties || []).map((target) => ({ $PropertyPath: pathOf(target) })),
                ...(sideEffects.TargetEntities || []).map((target) => ({ $NavigationPropertyPath: pathOf(target) }))
            ];
            return targets.length ? targets : [{ $PropertyPath: MESSAGES }];
        }

        async function run(context, sideEffects) {
            const action = context.getModel().bindContext(`${sideEffects.TriggerAction}(...)`, context);
            try {
                await (action.invoke || action.execute).call(action, "$auto", true);
            } catch (error) {
                Log.error(`Side-effect action ${sideEffects.TriggerAction} failed`, error);
            } finally {
                action.destroy();
            }
            try {
                const targets = targetsOf(sideEffects);
                const others = targets.filter((target) => target.$PropertyPath !== MESSAGES);
                if (others.length) {
                    await context.requestSideEffects(others, "$auto");
                }
                if (others.length !== targets.length) {
                    await loadMessages(context);
                }
            } catch (error) {
                Log.error("Requesting side-effect targets failed", error);
            }
        }

        function jobsFor(context, property) {
            const metaModel = context.getModel().getMetaModel();
            const jobs = triggerSideEffects(metaModel, metaModel.getMetaPath(context.getPath()))
                .filter((sideEffects) => isSource(sideEffects, property))
                .map((sideEffects) => [context, sideEffects]);

            const parent = context.getBinding?.()?.getContext?.();
            if (parent?.getPath && context.getPath().startsWith(`${parent.getPath()}/`)) {
                const navigation = context
                    .getPath()
                    .substring(parent.getPath().length + 1)
                    .replace(/\(.*$/, "");
                triggerSideEffects(metaModel, metaModel.getMetaPath(parent.getPath()))
                    .filter((sideEffects) => isSource(sideEffects, property, navigation))
                    .forEach((sideEffects) => jobs.push([parent, sideEffects]));
            }
            return jobs;
        }

        function onPropertyChange(event) {
            const { context, path, promise } = event.getParameters();
            if (!context || !path || path.includes("/") || context.getProperty("IsActiveEntity") !== false) {
                return;
            }
            const jobs = jobsFor(context, path);
            if (!jobs.length) {
                return;
            }
            Promise.resolve(promise)
                .catch(() => undefined)
                .then(() => Promise.all(jobs.map(([target, sideEffects]) => run(target, sideEffects))));
        }

        const ANSWERED_QUESTIONS = [/^ZTS_MAINT(_PL)?\/043$/];
        let questionsDropped = false;

        function dropAnsweredQuestions() {
            if (questionsDropped) {
                return;
            }
            questionsDropped = true;
            const messageManager = Core.getMessageManager();
            const messageModel = messageManager.getMessageModel();
            messageModel.bindList("/").attachChange(() => {
                const repeated = messageModel
                    .getData()
                    .filter(
                        (message) =>
                            message.getType() === "Warning" &&
                            message.getPersistent() &&
                            ANSWERED_QUESTIONS.some((code) => code.test(message.getCode() || ""))
                    );
                if (repeated.length) {
                    messageManager.removeMessages(repeated);
                }
            });
        }

        const SHOWN_TEXT_LIFETIME = 60 * 1000;
        const shownInDialog = new Map();
        let errorBoxGuarded = false;

        function messageViews(dialog) {
            return dialog.getContent().filter((content) => content.isA("sap.m.MessageView"));
        }

        function rememberTexts(dialog) {
            const now = Date.now();
            messageViews(dialog)
                .flatMap((view) => view.getItems())
                .forEach((item) => shownInDialog.set(item.getTitle(), now));
        }

        function alreadyShown(formattedText) {
            Element.registry
                .filter((control) => control.isA("sap.m.Dialog") && control.isOpen())
                .forEach(rememberTexts);
            const text = formattedText.getHtmlText().replace(/<[^>]*>/g, " ");
            const now = Date.now();
            return [...shownInDialog].some(
                ([shown, time]) => shown && now - time < SHOWN_TEXT_LIFETIME && text.includes(shown)
            );
        }

        function removeShownErrors() {
            const now = Date.now();
            const texts = new Set(
                [...shownInDialog].filter(([, time]) => now - time < SHOWN_TEXT_LIFETIME).map(([text]) => text)
            );
            const messageManager = Core.getMessageManager();
            const shown = messageManager
                .getMessageModel()
                .getData()
                .filter((message) => message.getType() === "Error" && texts.has(message.getMessage()));
            if (shown.length) {
                messageManager.removeMessages(shown);
            }
        }

        function skipDuplicateErrorBox() {
            if (errorBoxGuarded) {
                return;
            }
            errorBoxGuarded = true;
            const openDialog = Dialog.prototype.open;
            Dialog.prototype.open = function () {
                const result = openDialog.apply(this, arguments);
                if (messageViews(this).length) {
                    rememberTexts(this);
                    removeShownErrors();
                }
                return result;
            };
            const showError = MessageBox.error;
            MessageBox.error = function (message, options) {
                if (message?.isA?.("sap.m.FormattedText") && alreadyShown(message)) {
                    const closed = () => {
                        options?.onClose?.(MessageBox.Action.CLOSE);
                        removeShownErrors();
                    };
                    const messageDialog = Element.registry
                        .filter((control) => control.isA("sap.m.Dialog") && control.isOpen())
                        .find((dialog) => messageViews(dialog).length);
                    if (messageDialog) {
                        messageDialog.attachEventOnce("afterClose", closed);
                    } else {
                        setTimeout(closed);
                    }
                    return undefined;
                }
                return showError.apply(this, arguments);
            };
        }

        const I18N_PLACEHOLDER = /^\{@i18n>([^}]+)\}$/;

        function translateLinkPlaceholders(bundle) {
            if (!bundle || Link.prototype.mmoPlaceholdersTranslated) {
                return;
            }
            Link.prototype.mmoPlaceholdersTranslated = true;
            const translate = (text) => {
                const key = typeof text === "string" && I18N_PLACEHOLDER.exec(text)?.[1];
                return key ? bundle.getText(key) : text;
            };
            const setText = Link.prototype.setText;
            Link.prototype.setText = function (text, ...rest) {
                return setText.call(this, translate(text), ...rest);
            };
            Element.registry
                .filter((control) => control.isA("sap.m.Link") && I18N_PLACEHOLDER.test(control.getText()))
                .forEach((link) => link.setText(link.getText()));
        }

        function ignoreETagInTriggerActions() {
            Component.registry
                .filter((component) => typeof component.getSideEffectsService === "function")
                .map((component) => component.getSideEffectsService())
                .filter((service) => service?.executeAction && !service.mmoIgnoresETag)
                .forEach((service) => {
                    service.mmoIgnoresETag = true;
                    service.executeAction = function (triggerAction, context, groupId) {
                        const action = context.getModel().bindContext(`${triggerAction}(...)`, context);
                        return action.execute(groupId || context.getBinding().getUpdateGroupId(), true);
                    };
                });
        }

        return {
            isNeeded: NEEDED,

            install: function (model) {
                if (!NEEDED || !model || installed.has(model)) {
                    return;
                }
                installed.add(model);
                model.attachPropertyChange(onPropertyChange);
                ignoreETagInTriggerActions();
                dropAnsweredQuestions();
                skipDuplicateErrorBox();
                Log.info("Side-effect TriggerAction fallback active (Fiori elements without the 1.120.20 fix)");
            },

            refreshAfterChildDelete: async function (view, deletedContexts) {
                const context = view?.getBindingContext?.();
                if (!NEEDED || !context || context.getProperty("IsActiveEntity") !== false) {
                    return;
                }
                const parentPath = `${context.getPath()}/`;
                if (!(deletedContexts || []).some((deleted) => deleted?.getPath?.().startsWith(parentPath))) {
                    return;
                }
                try {
                    await context.requestSideEffects([{ $NavigationPropertyPath: "" }], "$auto");
                } catch (error) {
                    Log.error("Refreshing the order after deleting rows failed", error);
                }
            },

            fixActionLabels: function (controller) {
                const i18n = controller?.getView?.().getModel("i18n");
                if (!NEEDED || !i18n || Core.getModel("@i18n")) {
                    return;
                }
                Core.setModel(i18n, "@i18n");
                translateLinkPlaceholders(i18n.getResourceBundle());
            },

            checkBeforeSave: async function (context) {
                if (!NEEDED || !context || context.getProperty("IsActiveEntity") !== false) {
                    return;
                }
                const model = context.getModel();
                const metaModel = model.getMetaModel();
                const type = metaModel.getObject(`${metaModel.getMetaPath(context.getPath())}/$Type`) || "";
                const prepare = model.bindContext(`${type.substring(0, type.lastIndexOf("."))}.Prepare(...)`, context);
                try {
                    await (prepare.invoke || prepare.execute).call(prepare, "$auto", true);
                } catch (error) {
                    Log.error("Draft validation (Prepare) before save failed", error);
                    return;
                } finally {
                    prepare.destroy();
                }

                const errors = (await loadMessages(context)).filter(
                    (message) => message.numericSeverity >= ERROR_SEVERITY
                );
                if (errors.length) {
                    const cancel = new Error("Save cancelled: draft has validation errors");
                    cancel.canceled = true;
                    throw cancel;
                }
            }
        };
    }
);
