sap.ui.define(
    [
        "sap/ui/core/mvc/ControllerExtension",
        "mmo/ext/handler/RevisionDatesHandler",
        "mmo/ext/handler/TriggerActionFallback"
    ],
    function (ControllerExtension, RevisionDatesHandler, TriggerActionFallback) {
        "use strict";

        return ControllerExtension.extend("mmo.ext.controller.ObjectPageExt", {
            override: {
                routing: {
                    onAfterBinding: function () {
                        const view = this.base.getView();
                        const model = view.getModel();
                        TriggerActionFallback.install(model);
                        TriggerActionFallback.fixActionLabels(this.base);
                        if (model && !this._revisionDates) {
                            this._revisionDates = new RevisionDatesHandler(
                                model,
                                view.getModel("i18n").getResourceBundle()
                            );
                        }
                    }
                },

                editFlow: {
                    onBeforeSave: async function (parameters) {
                        await this._revisionDates?.confirmFinishDate(parameters?.context);
                        await TriggerActionFallback.checkBeforeSave(parameters?.context);
                    }
                },

                onExit: function () {
                    this._revisionDates?.destroy();
                }
            }
        });
    }
);
