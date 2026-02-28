sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator"
], function (Controller, JSONModel, Filter, FilterOperator) {

    "use strict";

    return Controller.extend("project1.controller.Main", {

        onInit: function () {

            var oKpiModel = new JSONModel({
                totalOrders: 0,
                pendingOrders: 0,
                completedOrders: 0,
                totalRevenue: 0
            });

            this.getView().setModel(oKpiModel, "kpi");

            this._calculateKPIs();
        },

        /* ================= KPI CALCULATION (V4) ================= */

        _calculateKPIs: function () {

            var oModel = this.getOwnerComponent().getModel();

            if (!oModel) {
                return;
            }

            var oListBinding = oModel.bindList("/Orders");

            oListBinding.requestContexts().then(function (aContexts) {

                var total = aContexts.length;
                var pending = 0;
                var completed = 0;
                var revenue = 0;

                aContexts.forEach(function (oContext) {

                    var oOrder = oContext.getObject();

                    if (oOrder.ShippedDate) {
                        completed++;
                    } else {
                        pending++;
                    }

                    if (oOrder.Freight) {
                        revenue += parseFloat(oOrder.Freight);
                    }

                });

                this.getView().getModel("kpi").setData({
                    totalOrders: total,
                    pendingOrders: pending,
                    completedOrders: completed,
                    totalRevenue: revenue.toFixed(2)
                });

            }.bind(this));
        },

        /* ================= MULTI FILTER ================= */

        onApplyFilter: function () {

            var aFilters = [];

            var sSearch = this.byId("searchField").getValue();
            var sEmployee = this.byId("filterBox").getSelectedKey();
            var sStatus = this.byId("statusBox").getSelectedKey();

            if (sSearch) {
                aFilters.push(new Filter({
                    path: "OrderID",
                    operator: FilterOperator.Contains,
                    value1: sSearch
                }));
            }

            if (sEmployee) {
                aFilters.push(new Filter({
                    path: "EmployeeID",
                    operator: FilterOperator.EQ,
                    value1: sEmployee
                }));
            }

            if (sStatus === "pending") {
                aFilters.push(new Filter({
                    path: "ShippedDate",
                    operator: FilterOperator.EQ,
                    value1: null
                }));
            }

            if (sStatus === "completed") {
                aFilters.push(new Filter({
                    path: "ShippedDate",
                    operator: FilterOperator.NE,
                    value1: null
                }));
            }

            this.byId("orderTable")
                .getBinding("items")
                .filter(aFilters);
        },

        /* ================= SEGMENT SWITCH ================= */

        onSegmentChange: function (oEvent) {

            var sKey = oEvent.getParameter("key");
            var oComboBox = this.byId("filterBox");

            if (sKey === "employee") {

                oComboBox.bindItems({
                    path: "/Employees",
                    template: new sap.ui.core.Item({
                        key: "{EmployeeID}",
                        text: "{FirstName} {LastName}"
                    })
                });

            } else {

                oComboBox.bindItems({
                    path: "/Products",
                    template: new sap.ui.core.Item({
                        key: "{ProductID}",
                        text: "{ProductName}"
                    })
                });
            }
        }

    });
});