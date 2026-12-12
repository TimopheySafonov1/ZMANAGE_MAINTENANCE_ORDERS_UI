sap.ui.define([
    "sap/ui/test/opaQunit",
    "./pages/JourneyRunner"
], function (opaTest, runner) {
    "use strict";

    function journey() {
        QUnit.module("MaintenanceOrderObjectPageObjectPage journey");

        opaTest("Navigate to MaintenanceOrderObjectPageObjectPage", function (Given, When, Then) {
            Given.iStartMyApp();
            When.onTheMaintenanceOrderListGenerated.onFilterBar().iExecuteSearch();
            Then.onTheMaintenanceOrderListGenerated.onTable().iCheckRows();
            When.onTheMaintenanceOrderListGenerated.onTable().iPressRow(0);

            Then.onTheMaintenanceOrderObjectPageGenerated.iSeeThisPage();
        });

        opaTest("Check header actions of the Object Page", function (Given, When, Then) {
            Then.onTheMaintenanceOrderObjectPageGenerated.onHeader().iCheckAction({ service: "com.sap.gateway.srvd.zui_ts_maintenance_order.v0001", action: "releaseOrder", unbound: false });
            Then.onTheMaintenanceOrderObjectPageGenerated.onHeader().iCheckAction({ service: "com.sap.gateway.srvd.zui_ts_maintenance_order.v0001", action: "completeOrder", unbound: false });
        });

        opaTest("Check header facets of the Object Page", function (Given, When, Then) {
            Then.onTheMaintenanceOrderObjectPageGenerated.onHeader().iCheckHeaderFacet({ facetId: "HeaderStatus" });
        });

        opaTest("Check the number of sections of the Object Page", function (_Given, _When, Then) {
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckNumberOfSections(5);
        });

        opaTest("Check the OrderDetails section of the Object Page", function (_Given, When, Then) {
            When.onTheMaintenanceOrderObjectPageGenerated.iPressSectionIconTabFilterButton("OrderDetails");
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckSection({ section: "OrderDetails" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "Description" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "OrderType" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "LongText" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "TechObject" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "TechObjType" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "WorkCenter" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "OrderDetails" }).iCheckField({ property: "PlanningPlant" });
        });

        opaTest("Check the DatesAndCosts section of the Object Page", function (_Given, When, Then) {
            When.onTheMaintenanceOrderObjectPageGenerated.iPressSectionIconTabFilterButton("DatesAndCosts");
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckSection({ section: "DatesAndCosts" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "Priority" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "MaintRevision" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "MaintOrdBasicStartDateTime" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "MaintOrdBasicFinishDateTime" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "MaintOrdFinalDueDateTime" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "TotalPlannedCosts" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onForm({ section: "DatesAndCosts" }).iCheckField({ property: "TotalActualCosts" });
        });

        opaTest("Check the Operations section of the Object Page", function (_Given, When, Then) {
            When.onTheMaintenanceOrderObjectPageGenerated.iPressSectionIconTabFilterButton("Operations");
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckSection({ section: "Operations" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onTable({ property: "_Operations" }).iCheckColumns(undefined, {"OperationId":{"header":"Numer operacji"},"Description":{"header":"Opis"},"PersonResp":{"header":"Osoba odpowiedzialna"},"PlannedWork":{"header":"Praca planowana"},"PlannedWorkDuration":{"header":"Planowany czas trwania"},"ActualWork":{"header":"Praca rzeczywista"},"ActualWorkDuration":{"header":"Rzeczywisty czas trwania"},"PlannedStart":{"header":"Planowany początek"},"PlannedFinish":{"header":"Planowany koniec"}});
        });

        opaTest("Check the CostItems section of the Object Page", function (_Given, When, Then) {
            When.onTheMaintenanceOrderObjectPageGenerated.iPressSectionIconTabFilterButton("CostItems");
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckSection({ section: "CostItems" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onTable({ property: "_Costs" }).iCheckColumns(undefined, {"OperationId":{"header":"Operacja"},"PlannedCosts":{"header":"Koszty planowane"},"ActualCosts":{"header":"Koszty rzeczywiste"}});
        });

        opaTest("Check the Status section of the Object Page", function (_Given, When, Then) {
            When.onTheMaintenanceOrderObjectPageGenerated.iPressSectionIconTabFilterButton("Status");
            Then.onTheMaintenanceOrderObjectPageGenerated.iCheckSection({ section: "Status" });
            Then.onTheMaintenanceOrderObjectPageGenerated.onTable({ property: "_Status" }).iCheckColumns(undefined, {"Status":{"header":"Status"},"StatusDescription":{"header":"Opis statusu"},"StatusChangedAt":{"header":"Zmieniono"}});
        });

        opaTest("Teardown", function (Given, When, Then) { 
            Given.iTearDownMyApp();
        });
    }

    runner.run([journey]);
});