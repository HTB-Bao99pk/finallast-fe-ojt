import { useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import reportService from "../../../services/ReportService";
import type {
  RevenueReport,
  ExpenseReport,
  InventoryReport,
  ProductPerformance,
  ProfitLossReport,
} from "../../../types/Report";
import {
  RevenueTab,
  ExpenseTab,
  InventoryTab,
  PerformanceTab,
  ProfitLossTab,
} from "../../../components/report"
import "./Report.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

const tabs = ["Revenue", "Expense", "Inventory", "Performance", "Profit/Loss"];

export default function ReportManagerment() {
  const [activeTab, setActiveTab] = useState("Revenue");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [franchiseId, setFranchiseId] = useState("");
  const [warehouseId, setWarehouseId] = useState("");
  const [category, setCategory] = useState("");

  const [revenueReport, setRevenueReport] = useState<RevenueReport | null>(
    null
  );
  const [expenseReport, setExpenseReport] = useState<ExpenseReport | null>(
    null
  );
  const [inventoryReport, setInventoryReport] =
    useState<InventoryReport | null>(null);
  const [performanceReport, setPerformanceReport] =
    useState<ProductPerformance | null>(null);
  const [profitLossReport, setProfitLossReport] =
    useState<ProfitLossReport | null>(null);

  const handleError = (err: any) => {
    setError(err?.response?.data?.message || "Something went wrong.");
    setLoading(false);
  };

  const generateRevenue = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await reportService.generateRevenueReport({
        franchiseId: franchiseId || null,
        startDate,
        endDate,
      });
      setRevenueReport(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const generateExpense = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await reportService.generateExpenseReport({
        franchiseId: franchiseId || null,
        startDate,
        endDate,
      });
      setExpenseReport(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const generateInventory = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await reportService.generateInventoryReport({
        franchiseId: franchiseId || null,
        warehouseId: warehouseId || null,
      });
      setInventoryReport(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const generatePerformance = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await reportService.generateProductPerformance({
        franchiseId: franchiseId || null,
        startDate,
        endDate,
        category: category || null,
      });
      setPerformanceReport(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const generateProfitLoss = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await reportService.generateProfitLoss({
        franchiseId: franchiseId || null,
        startDate,
        endDate,
      });
      setProfitLossReport(res.data);
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (reportId: string) => {
    try {
      const reportType = activeTab.toLowerCase().replace("/", "-");
      const res = await reportService.exportReport(reportId, reportType);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${reportType}-report.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      setError("Export failed.");
    }
  };


  return (
    <div className="report-container">
      {/* Header */}
      <div className="report-header">
        <div className="report-header-content">
          <div className="report-header-left">
            <h1>Admin Reports</h1>
            <p>
              Comprehensive analytical data for Capital Coffee operations.
            </p>
          </div>
          <div className="report-header-actions">
            <div className="search-wrapper">
              <i className="fas fa-search"></i>
              <input
                type="text"
                placeholder="Search data..."
              />
            </div>
            <button className="btn-secondary">
              <i className="fas fa-download"></i> Export PDF
            </button>
            <button className="btn-primary">
              <i className="fas fa-calendar-alt"></i> Last 30 Days
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="report-content">
        {/* Tabs */}
        <div className="tabs-container">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setError("");
              }}
              className={`tab-button ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            <i className="fas fa-exclamation-circle"></i>
            {error}
          </div>
        )}

        {/* Tab Content */}
        {activeTab === "Revenue" && (
          <RevenueTab
            revenueReport={revenueReport}
            franchiseId={franchiseId}
            startDate={startDate}
            endDate={endDate}
            loading={loading}
            onFranchiseChange={setFranchiseId}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onGenerate={generateRevenue}
            onExport={handleExport}
          />
        )}

        {activeTab === "Expense" && (
          <ExpenseTab
            expenseReport={expenseReport}
            franchiseId={franchiseId}
            startDate={startDate}
            endDate={endDate}
            loading={loading}
            onFranchiseChange={setFranchiseId}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onGenerate={generateExpense}
            onExport={handleExport}
          />
        )}

        {activeTab === "Inventory" && (
          <InventoryTab
            inventoryReport={inventoryReport}
            franchiseId={franchiseId}
            warehouseId={warehouseId}
            loading={loading}
            onFranchiseChange={setFranchiseId}
            onWarehouseChange={setWarehouseId}
            onGenerate={generateInventory}
            onExport={handleExport}
          />
        )}

        {activeTab === "Performance" && (
          <PerformanceTab
            performanceReport={performanceReport}
            franchiseId={franchiseId}
            startDate={startDate}
            endDate={endDate}
            category={category}
            loading={loading}
            onFranchiseChange={setFranchiseId}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onCategoryChange={setCategory}
            onGenerate={generatePerformance}
            onExport={handleExport}
          />
        )}

        {activeTab === "Profit/Loss" && (
          <ProfitLossTab
            profitLossReport={profitLossReport}
            franchiseId={franchiseId}
            startDate={startDate}
            endDate={endDate}
            loading={loading}
            onFranchiseChange={setFranchiseId}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onGenerate={generateProfitLoss}
            onExport={handleExport}
          />
        )}
      </div>
    </div>
  );
}
