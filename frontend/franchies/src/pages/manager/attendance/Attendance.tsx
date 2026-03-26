import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getShiftsByDate as getShiftsByDateService } from "../../../services/shiftService";
import { Clock, MapPin, Users, RefreshCw, ChevronRight, CalendarX2 } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import {
    formatManagerBranchDisplay,
    resolveManagerBranchContext,
    resolveManagerBranchDisplayMap,
} from "../../../services/managerBranchService";

const getTodayDateLocal = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const getInitialAttendanceDate = () => {
    try {
        const dateFromQuery = new URLSearchParams(window.location.search).get("date");
        if (dateFromQuery) return dateFromQuery;
    } catch {
        // ignore
    }
    return getTodayDateLocal();
};

const formatTime = (time: any) => {
    if (!time) return "--";
    if (typeof time === "string") return time.substring(0, 5);
    if (Array.isArray(time)) return `${String(time[0]).padStart(2, "0")}:${String(time[1] || 0).padStart(2, "0")}`;
    return "--";
};

const formatShiftId = (id: string) => {
    if (!id) return "--";
    return `SH-${id.substring(0, 5).toUpperCase()}`;
};

function getPeriod(startTime: any) {
    let h = 0;
    if (Array.isArray(startTime)) h = parseInt(startTime[0] ?? "0", 10);
    else if (typeof startTime === "string") h = parseInt(startTime.split(":")[0] ?? "0", 10);

    if (h >= 5 && h < 12) return { label: "Morning", color: "#f97316", bg: "#fff7ed", emoji: "AM" };
    if (h >= 12 && h < 18) return { label: "Afternoon", color: "#3b82f6", bg: "#eff6ff", emoji: "PM" };
    return { label: "Night", color: "#8b5cf6", bg: "#f5f3ff", emoji: "NT" };
}

const STATUS_PILL: Record<string, any> = {
    OPEN: { bg: "#dcfce7", color: "#15803d", dot: "#22c55e", label: "Open" },
    PREPARING: { bg: "#fef9c3", color: "#a16207", dot: "#eab308", label: "Preparing" },
    CLOSED: { bg: "#f3f4f6", color: "#6b7280", dot: "#9ca3af", label: "Closed" },
};

function ShiftCard({ shift, onClick, highlight = false, innerRef = null, branchLabel }: any) {
    const [hovered, setHovered] = useState(false);
    const [pressed, setPressed] = useState(false);
    const period = getPeriod(shift.startTime);
    const canMark = shift.status !== "CLOSED";
    const pillCfg = STATUS_PILL[shift.status] ?? STATUS_PILL.CLOSED;

    return (
        <div
            ref={innerRef}
            onClick={onClick}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => {
                setHovered(false);
                setPressed(false);
            }}
            onMouseDown={() => setPressed(true)}
            onMouseUp={() => setPressed(false)}
            style={{
                background: highlight ? "#fff7ed" : "#fff",
                borderRadius: 16,
                border: `2px solid ${highlight ? "#fb923c" : hovered ? period.color : "#e8eaed"}`,
                padding: "18px 20px",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                gap: 14,
                boxShadow: hovered || highlight ? `0 8px 24px ${period.color}20` : "0 1px 4px rgba(0,0,0,.05)",
                transform: pressed ? "scale(.98)" : hovered ? "translateY(-2px)" : "none",
                transition: "all .18s ease",
            }}
        >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div
                        style={{
                            width: 44,
                            height: 44,
                            borderRadius: 12,
                            background: period.bg,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 13,
                            fontWeight: 700,
                            transition: "transform .18s",
                            transform: hovered ? "scale(1.1)" : "none",
                        }}
                    >
                        {period.emoji}
                    </div>
                    <div>
                        <div style={{ fontWeight: 800, fontSize: 14, color: "#111827" }}>{formatShiftId(shift.id)}</div>
                        <div style={{ fontSize: 12, fontWeight: 600, color: period.color }}>{period.label} Shift</div>
                    </div>
                </div>
                <span
                    style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "3px 10px",
                        borderRadius: 20,
                        fontSize: 11,
                        fontWeight: 700,
                        background: pillCfg.bg,
                        color: pillCfg.color,
                    }}
                >
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: pillCfg.dot }} />
                    {pillCfg.label}
                </span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151" }}>
                    <Clock size={16} style={{ color: "#9ca3af", flexShrink: 0 }} /> {formatTime(shift.startTime)} - {formatTime(shift.endTime)}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151" }}>
                    <MapPin size={16} style={{ color: "#9ca3af", flexShrink: 0 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontWeight: 500 }}>{branchLabel}</span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#374151" }}>
                    <Users size={16} style={{ color: "#9ca3af", flexShrink: 0 }} /> {shift.staffCount ?? "0"} staff assigned
                </div>
            </div>

            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    padding: "10px 0",
                    borderRadius: 10,
                    fontSize: 13,
                    fontWeight: 700,
                    background: hovered ? (canMark ? period.color : "#e5e7eb") : canMark ? "#fff7ed" : "#f9fafb",
                    color: hovered ? (canMark ? "#fff" : "#9ca3af") : canMark ? period.color : "#9ca3af",
                    border: `1.5px solid ${canMark ? (hovered ? period.color : `${period.color}40`) : "#e5e7eb"}`,
                    transition: "all .18s ease",
                    marginTop: 4,
                }}
            >
                {canMark ? "Mark Attendance" : "View Attendance"}
                {hovered && <ChevronRight size={16} />}
            </div>
        </div>
    );
}

export default function Attendance() {
    const navigate = useNavigate();
    const { user } = useAuth();

    const authFranchiseId = user?.franchiseId || user?.raw?.franchiseId || "";

    const [date, setDate] = useState(getInitialAttendanceDate());
    const [shifts, setShifts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [targetShiftId, setTargetShiftId] = useState<string | null>(null);
    const [currentBranchId, setCurrentBranchId] = useState("");
    const [branchDisplay, setBranchDisplay] = useState("");
    const [branchDisplayMap, setBranchDisplayMap] = useState<Record<string, string>>({});

    useEffect(() => {
        let mounted = true;

        const loadBranchData = async () => {
            const [context, displayMap] = await Promise.all([
                resolveManagerBranchContext(authFranchiseId as string),
                resolveManagerBranchDisplayMap(authFranchiseId as string),
            ]);

            if (!mounted) return;

            setCurrentBranchId(context?.branchId || "");
            setBranchDisplay(context?.displayName || "");
            setBranchDisplayMap(displayMap || {});
        };

        loadBranchData();
        return () => {
            mounted = false;
        };
    }, [authFranchiseId]);

    const load = (d: string) => {
        if (!currentBranchId || !currentBranchId.trim()) {
            setError("Waiting for branch context...");
            setShifts([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        getShiftsByDateService(d, currentBranchId)
            .then((data: any) => {
                const list = data?.content || (Array.isArray(data) ? data : []);
                setShifts(list);
            })
            .catch((e: any) => setError(e.message))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            const sid = params.get("shiftId");
            if (sid) setTargetShiftId(sid);
        } catch {
            // ignore
        }
    }, []);

    useEffect(() => {
        if (date && currentBranchId && currentBranchId.trim()) {
            load(date);
        }
    }, [date, currentBranchId]);

    return (
        <div style={{ fontFamily: "'Plus Jakarta Sans','DM Sans',sans-serif" }}>
            <style>{"@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }"}</style>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
                <div>
                    <h1 style={{ fontSize: 22, fontWeight: 800, color: "#111827", margin: 0 }}>Attendance</h1>
                    <p style={{ color: "#6b7280", fontSize: 14, margin: "4px 0 0" }}>Select a shift to mark or view staff attendance.</p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 13, color: "#6b7280", fontWeight: 600 }}>Date:</span>
                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 cursor-pointer"
                    />
                    <button
                        onClick={() => setDate(getTodayDateLocal())}
                        className="px-4 py-2 rounded-lg text-sm font-bold text-white bg-amber-500 hover:bg-amber-600 transition-colors shadow-sm"
                    >
                        Today
                    </button>
                    <button
                        onClick={() => load(date)}
                        className="px-4 py-2 flex items-center gap-2 rounded-lg text-sm font-bold border border-gray-200 text-gray-600 bg-white hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw size={16} style={{ animation: loading ? "spin 1s linear infinite" : "none" }} /> Refresh
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ padding: "12px 16px", borderRadius: 10, marginBottom: 16, background: "#fef2f2", border: "1px solid #fca5a5", color: "#b91c1c", fontSize: 13 }}>
                    {error}
                </div>
            )}

            {loading ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 72, gap: 10, color: "#9ca3af", fontSize: 14, fontWeight: 500 }}>
                    <RefreshCw style={{ animation: "spin 1s linear infinite" }} size={24} />
                    Loading shifts...
                </div>
            ) : shifts.length === 0 ? (
                <div style={{ textAlign: "center", padding: 72, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                    <CalendarX2 size={48} style={{ color: "#d1d5db" }} />
                    <div style={{ fontSize: 15, fontWeight: 600, color: "#6b7280" }}>
                        No shifts found for <span style={{ color: "#b45309" }}>{date}</span>
                    </div>
                </div>
            ) : (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 16 }}>
                    {shifts.map((shift, i) => (
                        <div key={shift.id} style={{ animation: `fadeIn .25s ease ${i * 55}ms both` }}>
                            <style>{"@keyframes fadeIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"}</style>
                            <ShiftCard
                                innerRef={(el: any) => {
                                    if (el) el.setAttribute("data-shift-id", shift.id);
                                }}
                                shift={shift}
                                highlight={targetShiftId === shift.id}
                                branchLabel={formatManagerBranchDisplay(shift.branchId, branchDisplayMap, branchDisplay)}
                                onClick={() => navigate(`/manager/attendance/${shift.id}`)}
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
