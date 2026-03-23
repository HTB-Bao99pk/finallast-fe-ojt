import { useEffect, useState } from "react";
import type {
    NotificationLog,
    NotificationTemplate,
    NotificationStats,
} from "../api/notificationApi";

import {
    getStats,
    getLogs,
    getTemplates,
    deleteTemplate,
} from "../api/notificationApi"
export default function NotificationDashboardPage() {
    const [stats, setStats] = useState<NotificationStats>({ total: 0, sent: 0, failed: 0 });
    const [logs, setLogs] = useState<NotificationLog[]>([]);
    const [templates, setTemplates] = useState<NotificationTemplate[]>([]);
    const [activeTab, setActiveTab] = useState<"logs" | "templates">("logs");
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState("ALL");

    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        setLoading(true);
        try {
            const [s, l, t] = await Promise.all([
                getStats(),
                getLogs(),
                getTemplates(),
            ]);
            setStats(s);
            setLogs(l);
            setTemplates(t);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTemplate = async (id: number) => {
        if (!confirm("Xóa template này?")) return;
        await deleteTemplate(id);
        setTemplates((prev) => prev.filter((t) => t.id !== id));
    };

    const filteredLogs = statusFilter === "ALL"
        ? logs
        : logs.filter((l) => l.status === statusFilter);

    const statusColor = (status: string) => {
        if (status === "SENT") return "text-green-600 bg-green-100";
        if (status === "FAILED") return "text-red-600 bg-red-100";
        return "text-yellow-600 bg-yellow-100";
    };

    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-gray-500">Đang tải...</div>
        </div>
    );

    return (
        <div className="p-6 space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">
                        🔔 Notification Dashboard
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">
                        Quản lý email notification và template
                    </p>
                </div>
                <button
                    onClick={fetchAll}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition"
                >
                    🔄 Refresh
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 text-xl">
                            📧
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Tổng email</p>
                            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-green-600 text-xl">
                            ✅
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Gửi thành công</p>
                            <p className="text-2xl font-bold text-green-600">{stats.sent}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center text-red-600 text-xl">
                            ❌
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Gửi thất bại</p>
                            <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="flex border-b border-gray-100">
                    <button
                        onClick={() => setActiveTab("logs")}
                        className={`px-6 py-4 font-medium text-sm transition ${
                            activeTab === "logs"
                                ? "border-b-2 border-orange-500 text-orange-600"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        📋 Lịch sử gửi email
                    </button>
                    <button
                        onClick={() => setActiveTab("templates")}
                        className={`px-6 py-4 font-medium text-sm transition ${
                            activeTab === "templates"
                                ? "border-b-2 border-orange-500 text-orange-600"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                    >
                        📄 Quản lý Template
                    </button>
                </div>

                {/* Logs Tab */}
                {activeTab === "logs" && (
                    <div className="p-4">
                        {/* Filter */}
                        <div className="flex gap-2 mb-4">
                            {["ALL", "SENT", "FAILED", "PENDING"].map((s) => (
                                <button
                                    key={s}
                                    onClick={() => setStatusFilter(s)}
                                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
                                        statusFilter === s
                                            ? "bg-orange-500 text-white"
                                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                    }`}
                                >
                                    {s}
                                </button>
                            ))}
                        </div>

                        {/* Table */}
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Recipient</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Type</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Status</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Retry</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Sent At</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredLogs.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-10 text-gray-400">
                                            Chưa có dữ liệu
                                        </td>
                                    </tr>
                                ) : (
                                    filteredLogs.map((log) => (
                                        <tr key={log.id} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="py-3 px-4 text-gray-700">{log.recipient}</td>
                                            <td className="py-3 px-4 text-gray-600">{log.type}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(log.status)}`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-gray-600">{log.retryCount}</td>
                                            <td className="py-3 px-4 text-gray-500 text-xs">
                                                {log.sentAt ? new Date(log.sentAt).toLocaleString("vi-VN") : "—"}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Templates Tab */}
                {activeTab === "templates" && (
                    <div className="p-4">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-100">
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Code</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Channel</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Subject</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Updated</th>
                                    <th className="text-left py-3 px-4 text-gray-500 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {templates.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="text-center py-10 text-gray-400">
                                            Chưa có template nào
                                        </td>
                                    </tr>
                                ) : (
                                    templates.map((t) => (
                                        <tr key={t.id} className="border-b border-gray-50 hover:bg-gray-50">
                                            <td className="py-3 px-4">
                                                <span className="px-2 py-1 bg-orange-100 text-orange-700 rounded text-xs font-mono">
                                                    {t.code}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-gray-600">{t.channel}</td>
                                            <td className="py-3 px-4 text-gray-700">{t.subject}</td>
                                            <td className="py-3 px-4 text-gray-500 text-xs">
                                                {new Date(t.updatedAt).toLocaleString("vi-VN")}
                                            </td>
                                            <td className="py-3 px-4">
                                                <button
                                                    onClick={() => handleDeleteTemplate(t.id)}
                                                    className="text-red-500 hover:text-red-700 text-xs"
                                                >
                                                    Xóa
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}