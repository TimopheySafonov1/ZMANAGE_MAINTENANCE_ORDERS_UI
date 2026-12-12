sap.ui.define([
    "sap/ui/test/opaQunit",
    "./pages/JourneyRunner"
], function (opaTest, runner) {
    "use strict";

    function journey() {
        QUnit.module("MaintenanceOrderListListReport journey");

        const defaultTableId = "";

        opaTest("Start application", function (Given, When, Then) {
            Given.iStartMyApp();

            Then.onTheMaintenanceOrderListGenerated.iSeeThisPage();
        });

        opaTest("Check filter bar", function (Given, When, Then) {
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "OrderId" });
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "OrderStatus" });
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "OrderType" });
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "TechObject" });
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "PlanningPlant" });
            Then.onTheMaintenanceOrderListGenerated.onFilterBar().iCheckFilterField({ property: "Priority" });
        });


        opaTest("Check table columns and actions", function (Given, When, Then) {
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckCreate({ visible: true });
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckDelete({ visible: true });
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckAction("Zwolnij", { enabled: false });
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckAction("Zakończ", { enabled: false });
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckColumns(undefined, {"OrderId":{"header":"Numer zlecenia"},"OrderStatus":{"header":"Status"},"OrderType":{"header":"Rodzaj zlecenia"},"Description":{"header":"Opis zlecenia"},"TechObject":{"header":"Obiekt techniczny"},"PlanningPlant":{"header":"Zakład planowania"},"WorkCenter":{"header":"Główne stanowisko robocze"},"Priority":{"header":"Priorytet"},"MaintOrdBasicStartDateTime":{"header":"Podstawowa data rozpoczęcia"},"MaintOrdBasicFinishDateTime":{"header":"Podstawowa data zakończenia"},"MaintOrdFinalDueDateTime":{"header":"Termin ostateczny"},"TotalPlannedCosts":{"header":"Koszty planowane łącznie"},"TotalActualCosts":{"header":"Koszty rzeczywiste łącznie"}});
        });

        opaTest("Navigate to ObjectPage", function (Given, When, Then) {
            When.onTheMaintenanceOrderListGenerated.onFilterBar().iExecuteSearch();
            Then.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iCheckRows();
            When.onTheMaintenanceOrderListGenerated.onTable(defaultTableId).iPressRow(0);
            Then.onTheMaintenanceOrderObjectPageGenerated.iSeeThisPage();
        });

        opaTest("Teardown", function (Given, When, Then) {
            Given.iTearDownMyApp();
        });
    }

    runner.run([journey]);
});