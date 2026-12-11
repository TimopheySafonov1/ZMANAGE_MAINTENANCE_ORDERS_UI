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
                        this._widenLongText(view);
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
                    },
                    onAfterDelete: async function (parameters) {
                        await TriggerActionFallback.refreshAfterChildDelete(this.base.getView(), parameters?.contexts);
                    }
                },

                onExit: function () {
                    this._revisionDates?.destroy();
                }
            },

            // "Szczegółowy opis" holds only the long text. Fiori elements lays every form out in up to
            // four columns, so the text box would get a quarter of the width - use one column instead.
            _widenLongText: function (view) {
                if (this._longTextWidened) {
                    return;
                }
                view.findAggregatedObjects(
                    true,
                    (control) => control.isA("sap.ui.layout.form.Form") && control.getId().includes("DetailedDescription")
                ).forEach((form) => {
                    const layout = form.getLayout();
                    if (layout?.isA("sap.ui.layout.form.ColumnLayout")) {
                        layout.setColumnsM(1).setColumnsL(1).setColumnsXL(1);
                        this._longTextWidened = true;
                    }
                });
            }
        });
    }
);
