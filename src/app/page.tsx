"use client";
import { useState, useEffect, useRef, useCallback, memo } from "react";

import {
    format,
    addDays,
    subDays,
    isToday,
    isYesterday,
    isTomorrow,
    subDays as subtractDays,
    startOfMonth,
    endOfMonth,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addMonths,
    subMonths,
    differenceInDays,
} from "date-fns";

import { zhCN } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { DEFAULT_PROMPT_CONFIG, PROMPT_TEMPLATES, type PromptConfig } from "@/lib/prompts";
import { ShareCard } from "@/components/ShareCard";

interface Question {
    id: number;
    date: string;
    question: string;
    my_answer: string | null;
    reference_answer: string | null;
    created_at: string;
    updated_at: string;
}

interface Followup {
    id: number;
    question_id: number;
    parent_id: number | null;
    content: string;
    user_response: string | null;
    depth: number;
    created_at: string;
    children?: Followup[];
}

interface DayStats {
    stats: Record<string, number>;
    totalQuestions: number;
    thoughtQuestions: number;
    streak: number;
}

const SettingsPanel = memo(function SettingsPanel(
    {
        isOpen,
        onClose,
        promptConfig,
        onSavePrompt,
        onResetPrompt
    }: {
        isOpen: boolean;
        onClose: () => void;
        promptConfig: PromptConfig;
        onSavePrompt: (config: PromptConfig) => void;
        onResetPrompt: () => void;
    }
) {
    const [activeTab, setActiveTab] = useState<"about" | "prompts">("about");
    const [editingPrompt, setEditingPrompt] = useState(promptConfig);
    const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);

    useEffect(() => {
        setEditingPrompt(promptConfig);
    }, [promptConfig]);

    if (!isOpen)
        return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{
                background: "rgba(20, 18, 15, 0.7)",
                backdropFilter: "blur(20px)"
            }}
            onClick={onClose}>
            <div
                className="w-full max-w-2xl max-h-[85vh] bg-[#FFFEF9] overflow-hidden animate-fade-in"
                style={{
                    borderRadius: "3px",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)"
                }}
                onClick={e => e.stopPropagation()}>
                <div
                    className="flex items-center justify-between px-8 py-5 border-b border-[#2D2D2D]/5">
                    <div className="flex items-center gap-3">
                        <span
                            className="text-sm tracking-[0.1em] text-[#2D2D2D]/80"
                            style={{
                                fontFamily: "Georgia, serif"
                            }}>设置</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-[#2D2D2D]/30 hover:text-[#2D2D2D]/70 transition-colors duration-300">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                            <path
                                d="M4 4L12 12M12 4L4 12"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round" />
                        </svg>
                    </button>
                </div>
                <div className="flex border-b border-[#2D2D2D]/5">
                    {(["about", "prompts"] as const).map(tab => <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                            "flex-1 py-4 text-xs tracking-[0.15em] uppercase transition-all duration-300 relative",
                            activeTab === tab ? "text-[#2D2D2D]" : "text-[#2D2D2D]/40 hover:text-[#2D2D2D]/60"
                        )}>
                        {tab === "about" ? "关于" : "自定义提示词"}
                        {activeTab === tab && <div
                            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-[1.5px] bg-[#2D2D2D]/60" />}
                    </button>)}
                </div>
                <div className="p-8 overflow-y-auto max-h-[60vh]">
                    {activeTab === "about" ? <div className="space-y-8">
                        <div className="text-center mb-10">
                            {}
                            <div className="w-24 h-16 mx-auto mb-5 opacity-70 overflow-visible">
                                <svg viewBox="0 0 128 80" className="w-full h-full">
                                    {}
                                    <path
                                        d="M12 68 Q44 44 80 56 Q102 60 116 64"
                                        fill="none"
                                        stroke="rgba(45,45,45,0.04)"
                                        strokeWidth="2"
                                        strokeLinecap="round" />
                                    {}
                                    <line
                                        x1="12"
                                        y1="76"
                                        x2="116"
                                        y2="76"
                                        stroke="rgba(45,45,45,0.03)"
                                        strokeWidth="1"
                                        strokeLinecap="round" />
                                    {}
                                    <g className="animate-sisyphus-stone">
                                        <circle
                                            cx="30"
                                            cy="62"
                                            r="5"
                                            fill="none"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5" />
                                        <text
                                            x="30"
                                            y="65"
                                            fontSize="7"
                                            fill="rgba(45,45,45,0.18)"
                                            textAnchor="middle"
                                            fontFamily="Georgia, serif">Q</text>
                                    </g>
                                    {}
                                    <g className="animate-sisyphus-push">
                                        {}
                                        <line
                                            x1="46"
                                            y1="68"
                                            x2="42"
                                            y2="58"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5"
                                            strokeLinecap="round" />
                                        {}
                                        <circle
                                            cx="41"
                                            cy="55"
                                            r="2.5"
                                            fill="none"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5" />
                                        {}
                                        <line
                                            x1="46"
                                            y1="68"
                                            x2="50"
                                            y2="74"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5"
                                            strokeLinecap="round" />
                                        {}
                                        <line
                                            x1="46"
                                            y1="68"
                                            x2="41"
                                            y2="75"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5"
                                            strokeLinecap="round" />
                                        {}
                                        <line
                                            x1="43"
                                            y1="62"
                                            x2="36"
                                            y2="60"
                                            stroke="rgba(45,45,45,0.12)"
                                            strokeWidth="1.5"
                                            strokeLinecap="round" />
                                        {}
                                        <line
                                            x1="36"
                                            y1="60"
                                            x2="34"
                                            y2="62"
                                            stroke="rgba(45,45,45,0.08)"
                                            strokeWidth="1"
                                            strokeLinecap="round" />
                                    </g>
                                </svg>
                            </div>
                            <h2
                                className="text-xl text-[#1A1A1A] mb-2"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>好奇心日记</h2>
                            <p className="text-xs text-[#2D2D2D]/40 tracking-wide">记录每一个好奇，发现思考的轨迹</p>
                        </div>
                        <div className="space-y-5">
                            <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#2D2D2D]/30">设计理念</h3>
                            <div className="text-sm text-[#2D2D2D]/60 leading-[2] space-y-4">
                                <p
                                    className="text-[#2D2D2D]/80"
                                    style={{
                                        fontSize: "12px"
                                    }}>「每一个问题，都是探索的开始」</p>
                                <p
                                    style={{
                                        fontSize: "12px"
                                    }}>我们相信，好奇心是人类最珍贵的品质。它让我们不断追问、不断探索、不断成长。</p>
                                <p
                                    style={{
                                        fontSize: "12px"
                                    }}>这个应用的设计灵感来源于 Day One 获奖设计理念：<em>"everything you need and nothing you don't"</em>——你需要的都有，不需要的都没有。</p>
                            </div>
                        </div>
                        <div className="space-y-4">
                            <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#2D2D2D]/30">功能介绍</h3>
                            <div className="grid grid-cols-2 gap-3">
                                {[{
                                    title: "记录好奇",
                                    desc: "每日问题记录"
                                }, {
                                    title: "深入思考",
                                    desc: "写下你的想法"
                                }, {
                                    title: "AI追问",
                                    desc: "启发性的追问"
                                }, {
                                    title: "思维热力图",
                                    desc: "好奇心轨迹"
                                }, {
                                    title: "智能总结",
                                    desc: "发现思维模式"
                                }, {
                                    title: "分享卡片",
                                    desc: "精美热敏风格"
                                }].map((f, i) => <div
                                    key={i}
                                    className="p-4 bg-[#2D2D2D]/[0.015]"
                                    style={{
                                        borderRadius: "2px"
                                    }}>
                                    <div className="text-xs text-[#2D2D2D]/80 mb-1">{f.title}</div>
                                    <div className="text-[10px] text-[#2D2D2D]/35">{f.desc}</div>
                                </div>)}
                            </div>
                        </div>
                    </div> : <div className="space-y-6">
                        <div>
                            <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#2D2D2D]/30 mb-4">预设模板</h3>
                            <div className="grid grid-cols-3 gap-2">
                                {PROMPT_TEMPLATES.map(template => <button
                                    key={template.id}
                                    onClick={() => {
                                        setSelectedTemplate(template.id);

                                        setEditingPrompt({
                                            systemPrompt: template.systemPrompt,
                                            followupPrompt: template.followupPrompt
                                        });
                                    }}
                                    className={cn(
                                        "p-4 text-left transition-all duration-300",
                                        selectedTemplate === template.id ? "bg-[#2D2D2D] text-white" : "bg-[#2D2D2D]/[0.02] hover:bg-[#2D2D2D]/[0.05] text-[#2D2D2D]"
                                    )}
                                    style={{
                                        borderRadius: "2px"
                                    }}>
                                    <div className="text-xs font-medium">{template.name}</div>
                                    <div
                                        className={cn(
                                            "text-[10px] mt-1",
                                            selectedTemplate === template.id ? "text-white/50" : "text-[#2D2D2D]/40"
                                        )}>
                                        {template.description}
                                    </div>
                                </button>)}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#2D2D2D]/30 mb-3">总结提示词 <span className="text-[#2D2D2D]/20 font-normal ml-1">用于生成思维总结</span>
                            </h3>
                            <textarea
                                value={editingPrompt.systemPrompt}
                                onChange={e => {
                                    setEditingPrompt({
                                        ...editingPrompt,
                                        systemPrompt: e.target.value
                                    });

                                    setSelectedTemplate(null);
                                }}
                                className="w-full h-40 p-4 text-sm bg-[#2D2D2D]/[0.015] border border-[#2D2D2D]/5 resize-none focus:outline-none focus:border-[#2D2D2D]/20 text-[#2D2D2D]/70 leading-[1.8] transition-colors duration-300"
                                style={{
                                    borderRadius: "2px"
                                }} />
                        </div>
                        <div>
                            <h3 className="text-[10px] tracking-[0.2em] uppercase text-[#2D2D2D]/30 mb-3">追问提示词 <span className="text-[#2D2D2D]/20 font-normal ml-1">用于即时追问</span>
                            </h3>
                            <textarea
                                value={editingPrompt.followupPrompt}
                                onChange={e => {
                                    setEditingPrompt({
                                        ...editingPrompt,
                                        followupPrompt: e.target.value
                                    });

                                    setSelectedTemplate(null);
                                }}
                                className="w-full h-28 p-4 text-sm bg-[#2D2D2D]/[0.015] border border-[#2D2D2D]/5 resize-none focus:outline-none focus:border-[#2D2D2D]/20 text-[#2D2D2D]/70 leading-[1.8] transition-colors duration-300"
                                style={{
                                    borderRadius: "2px"
                                }} />
                        </div>
                        <div
                            className="flex items-center justify-between pt-4 border-t border-[#2D2D2D]/5">
                            <button
                                onClick={onResetPrompt}
                                className="text-[10px] text-[#2D2D2D]/30 hover:text-[#2D2D2D]/60 transition-colors duration-300 tracking-wider">恢复默认</button>
                            <button
                                onClick={() => {
                                    onSavePrompt(editingPrompt);
                                    onClose();
                                }}
                                className="px-6 py-2.5 text-[10px] bg-[#2D2D2D] text-white hover:bg-[#1A1A1A] transition-colors duration-300 tracking-wider"
                                style={{
                                    borderRadius: "2px"
                                }}>保存设置</button>
                        </div>
                    </div>}
                </div>
            </div>
        </div>
    );
});

const HeatmapCalendar = memo(function HeatmapCalendar(
    {
        stats,
        selectedDate,
        onSelectDate,
        streak,
        totalQuestions,
        thoughtQuestions
    }: {
        stats: Record<string, number>;
        selectedDate: Date;
        onSelectDate: (date: Date) => void;
        streak: number;
        totalQuestions: number;
        thoughtQuestions: number;
    }
) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [hoverDate, setHoverDate] = useState<string | null>(null);
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);

    const days = eachDayOfInterval({
        start: monthStart,
        end: monthEnd
    });

    const startDay = monthStart.getDay();
    const emptyDays = Array(startDay).fill(null);
    const weekDays = ["日", "一", "二", "三", "四", "五", "六"];

    const getIntensity = (date: string) => {
        const count = stats[date] || 0;

        if (count === 0)
            return 0;

        if (count === 1)
            return 1;

        if (count === 2)
            return 2;

        return 3;
    };

    const intensityColors = [
        "bg-[#2D2D2D]/[0.015]",
        "bg-[#2D2D2D]/[0.06]",
        "bg-[#2D2D2D]/[0.12]",
        "bg-[#2D2D2D]/[0.22]"
    ];

    return (
        <div
            className="bg-[#2D2D2D]/[0.006] p-5 relative"
            style={{
                borderRadius: "2px"
            }}>
            {}
            <div
                className="flex items-start justify-between mb-4 pb-4 border-b border-[#2D2D2D]/5">
                <div className="flex items-start gap-5">
                    {[{
                        value: totalQuestions,
                        label: "问题",
                        icon: "Q"
                    }, {
                        value: thoughtQuestions,
                        label: "思考",
                        icon: "✓"
                    }, {
                        value: streak,
                        label: "连续",
                        icon: "·"
                    }].map((stat, i) => <div key={i} className="flex flex-col items-center gap-0.5">
                        <div
                            className="text-base text-[#2D2D2D]"
                            style={{
                                fontFamily: "Georgia, serif"
                            }}>
                            {stat.value}
                        </div>
                        <div
                            className="flex flex-col text-[7px] tracking-[0.1em] text-[#2D2D2D]/25 leading-[1.4]">
                            {stat.label.split("").map((char, ci) => <span key={ci} className="text-center">{char}</span>)}
                        </div>
                    </div>)}
                </div>
                {streak >= 3 && <div
                    className="flex items-center gap-1.5 px-2 py-1 bg-[#2D2D2D]/[0.02]"
                    style={{
                        borderRadius: "2px"
                    }}>
                    {}
                    <span
                        className="text-[10px] text-[#2D2D2D]/40"
                        style={{
                            fontFamily: "Georgia, serif"
                        }}>✦</span>
                    <span className="text-[8px] text-[#2D2D2D]/40">{streak}天</span>
                </div>}
            </div>
            {}
            <div className="flex items-center justify-between mb-3">
                <button
                    onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    className="p-1 text-[#2D2D2D]/15 hover:text-[#2D2D2D]/50 transition-colors duration-300">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path
                            d="M6 2L3 5L6 8"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round" />
                    </svg>
                </button>
                <div className="flex items-baseline gap-1.5 translate-y-[5px]">
                    <span
                        className="text-sm text-[#1A1A1A]"
                        style={{
                            fontFamily: "Georgia, serif"
                        }}>
                        {format(currentMonth, "M")}
                    </span>
                    <span className="text-[8px] tracking-[0.12em] uppercase text-[#2D2D2D]/20">
                        {format(currentMonth, "yyyy")}
                    </span>
                </div>
                <button
                    onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                    className="p-1 text-[#2D2D2D]/15 hover:text-[#2D2D2D]/50 transition-colors duration-300">
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path
                            d="M4 2L7 5L4 8"
                            stroke="currentColor"
                            strokeWidth="1.2"
                            strokeLinecap="round"
                            strokeLinejoin="round" />
                    </svg>
                </button>
            </div>
            {}
            <div className="grid grid-cols-7 gap-1 mb-1">
                {weekDays.map(
                    day => <div key={day} className="text-center text-[8px] text-[#2D2D2D]/20 py-0.5">{day}</div>
                )}
            </div>
            {}
            <div className="grid grid-cols-7 gap-1">
                {emptyDays.map((_, i) => <div key={`empty-${i}`} className="aspect-square" />)}
                {days.map(day => {
                    const dateStr = format(day, "yyyy-MM-dd");
                    const intensity = getIntensity(dateStr);
                    const isSelected = isSameDay(day, selectedDate);
                    const isTodayDate = isToday(day);
                    const count = stats[dateStr] || 0;

                    return (
                        <button
                            key={dateStr}
                            onClick={() => onSelectDate(day)}
                            onMouseEnter={() => setHoverDate(dateStr)}
                            onMouseLeave={() => setHoverDate(null)}
                            className={cn(
                                "aspect-square flex items-center justify-center text-[9px] transition-all duration-200 relative",
                                intensityColors[intensity],
                                isSelected && "ring-1 ring-[#2D2D2D]/30",
                                isTodayDate && !isSelected && "ring-[0.5px] ring-[#2D2D2D]/10",
                                "hover:ring-1 hover:ring-[#2D2D2D]/20"
                            )}
                            style={{
                                borderRadius: "1px"
                            }}
                            aria-label={`${format(day, "M月d日")}，${count}个问题`}>
                            <span
                                className={cn(
                                    "text-[#2D2D2D]/40",
                                    intensity > 1 && "text-[#2D2D2D]/80",
                                    isSelected && "text-[#2D2D2D]"
                                )}>
                                {format(day, "d")}
                            </span>
                            {}
                            {hoverDate === dateStr && count > 0 && <div
                                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2 py-1 bg-[#2D2D2D] text-white text-[8px] whitespace-nowrap z-10 animate-fade-in"
                                style={{
                                    borderRadius: "2px",
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.15)"
                                }}>
                                {count}个问题
                                                                                                                </div>}
                        </button>
                    );
                })}
            </div>
            {}
            {hoverDate && !stats[hoverDate] && <div
                className="absolute bottom-6 left-1/2 -translate-x-1/2 px-3 py-1.5 bg-[#2D2D2D]/80 text-white text-[9px] animate-fade-in"
                style={{
                    borderRadius: "2px",
                    backdropFilter: "blur(8px)"
                }}>
                {format(new Date(hoverDate), "M月d日 EEEE", {
                    locale: zhCN
                })}· 无记录
                                                        </div>}
            {}
            <div
                className="flex items-center justify-center gap-3 mt-3 pt-2.5 border-t border-[#2D2D2D]/5">
                {[0, 1, 2, 3].map(level => <div key={level} className="flex items-center gap-1">
                    <div
                        className={cn("w-2 h-2", intensityColors[level])}
                        style={{
                            borderRadius: "1px"
                        }} />
                    <span className="text-[8px] text-[#2D2D2D]/20">{level === 0 ? "无" : level}</span>
                </div>)}
            </div>
        </div>
    );
});

export default function Home() {
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [questions, setQuestions] = useState<Question[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newQuestion, setNewQuestion] = useState("");

    const [editForm, setEditForm] = useState({
        question: "",
        my_answer: "",
        reference_answer: ""
    });

    const [focusedQuestion, setFocusedQuestion] = useState<number | null>(null);
    const [showSettings, setShowSettings] = useState(false);
    const [promptConfig, setPromptConfig] = useState<PromptConfig>(DEFAULT_PROMPT_CONFIG);

    const [dayStats, setDayStats] = useState<DayStats>({
        stats: {},
        totalQuestions: 0,
        thoughtQuestions: 0,
        streak: 0
    });

    const [followupText, setFollowupText] = useState("");
    const [showFollowup, setShowFollowup] = useState(false);
    const [isFollowupLoading, setIsFollowupLoading] = useState(false);
    const [questionFollowups, setQuestionFollowups] = useState<Record<number, Followup[]>>({});
    const [followupResponses, setFollowupResponses] = useState<Record<number, string>>({});
    const [loadingFollowupFor, setLoadingFollowupFor] = useState<number | null>(null);
    const [hotQuestion, setHotQuestion] = useState<string>("");
    const [showHotQuestion, setShowHotQuestion] = useState(true);
    const [showExplore, setShowExplore] = useState(false);

    const [exploreQuestions, setExploreQuestions] = useState<Array<{
        id: number;
        question: string;
        date: string;
    }>>([]);

    const [exploreTotal, setExploreTotal] = useState(0);
    const [exploreSearch, setExploreSearch] = useState("");
    const [isExploreSearching, setIsExploreSearching] = useState(false);
    const [showAnalyze, setShowAnalyze] = useState(false);
    const [analyzeContent, setAnalyzeContent] = useState("");
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showSummary, setShowSummary] = useState(false);
    const [summaryDays, setSummaryDays] = useState(7);
    const [summaryContent, setSummaryContent] = useState("");
    const [isSummarizing, setIsSummarizing] = useState(false);
    const [summaryCompleted, setSummaryCompleted] = useState(false);
    const [useCustomDateRange, setUseCustomDateRange] = useState(false);

    const [summaryStartDate, setSummaryStartDate] = useState(() => {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        return format(d, "yyyy-MM-dd");
    });

    const [summaryEndDate, setSummaryEndDate] = useState(() => format(new Date(), "yyyy-MM-dd"));
    const [showShareCard, setShowShareCard] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [showWelcome, setShowWelcome] = useState(false);
    const [isFirstVisit, setIsFirstVisit] = useState(false);
    const [toastMessage, setToastMessage] = useState("");
    const [showToast, setShowToastState] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
    const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "saved">("idle");
    const [favoriteIds, setFavoriteIds] = useState<Set<number>>(new Set());

    const [discoverData, setDiscoverData] = useState<Record<number, {
        relatedQuestions: Array<{
            id: number;
            question: string;
            reason: string;
        }>;
        suggestions: string[];
        theme: string;
    }>>({});

    const [isDiscovering, setIsDiscovering] = useState<Record<number, boolean>>({});
    const [allQuestionsList, setAllQuestionsList] = useState<Question[]>([]);
    const [showCuriosityMap, setShowCuriosityMap] = useState(false);

    const [mapData, setMapData] = useState<{
        themes: Array<{
            name: string;
            emoji: string;
            description: string;
            questionIds: number[];
        }>;
        insights: string[];
        nextSteps: string[];
    } | null>(null);

    const [isMapLoading, setIsMapLoading] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const autoSaveTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        const saved = localStorage.getItem("curiosity-favorites");

        if (saved) {
            try {
                const ids = JSON.parse(saved) as number[];
                setFavoriteIds(new Set(ids));
            } catch (e) {
                console.error("Failed to load favorites:", e);
            }
        }
    }, []);

    const toggleFavorite = useCallback((id: number) => {
        setFavoriteIds(prev => {
            const newSet = new Set(prev);

            if (newSet.has(id)) {
                newSet.delete(id);
            } else {
                newSet.add(id);
            }

            localStorage.setItem("curiosity-favorites", JSON.stringify([...newSet]));
            return newSet;
        });
    }, []);

    const showToastMessage = useCallback((message: string) => {
        setToastMessage(message);
        setShowToastState(true);
        setTimeout(() => setShowToastState(false), 2000);
    }, []);

    useEffect(() => {
        setMounted(true);
        const saved = localStorage.getItem("curiosity-prompt-config");

        if (saved) {
            try {
                setPromptConfig(JSON.parse(saved));
            } catch (e) {
                console.error("Failed to load prompt config:", e);
            }
        }

        const hasVisited = localStorage.getItem("curiosity-visited");

        if (!hasVisited) {
            setIsFirstVisit(true);
            setShowWelcome(true);
            localStorage.setItem("curiosity-visited", "true");
        }
    }, []);

    useEffect(() => {
        if (showAddForm && inputRef.current) {
            inputRef.current.focus();
        }
    }, [showAddForm]);

    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                if (showCuriosityMap)
                    setShowCuriosityMap(false);
                else if (showExplore) {
                    setShowExplore(false);
                    setExploreSearch("");
                } else if (showSettings)
                    setShowSettings(false);
                else if (showSummary)
                    setShowSummary(false);
                else if (showShareCard)
                    setShowShareCard(false);
                else if (showWelcome)
                    setShowWelcome(false);
                else if (showAddForm) {
                    setShowAddForm(false);
                    setNewQuestion("");
                } else if (focusedQuestion)
                    setFocusedQuestion(null);
                else if (deleteConfirmId)
                    setDeleteConfirmId(null);
                else if (showDatePicker)
                    setShowDatePicker(false);
                else if (showKeyboardHelp)
                    setShowKeyboardHelp(false);
            }
        };

        window.addEventListener("keydown", handleEscape);
        return () => window.removeEventListener("keydown", handleEscape);
    }, [
        showCuriosityMap,
        showExplore,
        showSettings,
        showSummary,
        showShareCard,
        showWelcome,
        showAddForm,
        focusedQuestion,
        deleteConfirmId,
        showDatePicker,
        showKeyboardHelp
    ]);

    const handleSavePrompt = useCallback((config: PromptConfig) => {
        setPromptConfig(config);
        localStorage.setItem("curiosity-prompt-config", JSON.stringify(config));
    }, []);

    const handleResetPrompt = useCallback(() => {
        setPromptConfig(DEFAULT_PROMPT_CONFIG);
        localStorage.setItem("curiosity-prompt-config", JSON.stringify(DEFAULT_PROMPT_CONFIG));
    }, []);

    const fetchQuestions = async (date: Date) => {
        setIsLoading(true);

        try {
            const dateStr = format(date, "yyyy-MM-dd");
            const response = await fetch(`/api/questions?date=${dateStr}`);
            const data = await response.json();
            setQuestions(data.questions || []);
        } catch (error) {
            console.error("获取问题失败:", error);
            setQuestions([]);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const month = format(new Date(), "yyyy-MM");
            const response = await fetch(`/api/stats?month=${month}`);
            const data = await response.json();
            setDayStats(data);
        } catch (error) {
            console.error("获取统计失败:", error);
        }
    };

    const fetchDailyPrompts = async () => {
        try {
            const response = await fetch("/api/prompts");
            const data = await response.json();
            setHotQuestion(data.hotQuestion || "");
        } catch (error) {
            console.error("获取问题提示失败:", error);
        }
    };

    const fetchExploreQuestions = async (search: string = "") => {
        try {
            setIsExploreSearching(true);
            const searchParam = search ? `&search=${encodeURIComponent(search)}` : "";
            const response = await fetch(`/api/explore?limit=20${searchParam}`);
            const data = await response.json();
            setExploreQuestions(data.questions || []);
            setExploreTotal(data.total || 0);
        } catch (error) {
            console.error("获取问题库失败:", error);
        } finally {
            setIsExploreSearching(false);
        }
    };

    const handleDiscover = async (questionId: number, question: string) => {
        setIsDiscovering(prev => ({
            ...prev,
            [questionId]: true
        }));

        try {
            const response = await fetch("/api/discover", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    question,
                    excludeId: questionId
                })
            });

            if (response.ok) {
                const reader = response.body?.getReader();

                if (reader) {
                    const decoder = new TextDecoder();
                    let fullContent = "";

                    while (true) {
                        const {
                            done,
                            value
                        } = await reader.read();

                        if (done)
                            break;

                        fullContent += decoder.decode(value, {
                            stream: true
                        });
                    }

                    try {
                        let jsonStr = fullContent;
                        const jsonMatch = fullContent.match(/\{[\s\S]*\}/);

                        if (jsonMatch) {
                            jsonStr = jsonMatch[0];
                        }

                        const result = JSON.parse(jsonStr);

                        if (result.relatedQuestions?.length > 0) {
                            const supabaseResponse = await fetch(`/api/questions?date=all`);
                            const allData = await supabaseResponse.json();
                            const allQuestions = allData.questions || [];
                            setAllQuestionsList(allQuestions);

                            result.relatedQuestions = result.relatedQuestions.map((rq: any) => {
                                const fullQuestion = allQuestions.find((q: any) => q.id === rq.id);

                                return fullQuestion ? {
                                    ...rq,
                                    question: fullQuestion.question,
                                    date: fullQuestion.date
                                } : null;
                            }).filter(Boolean);
                        }

                        setDiscoverData(prev => ({
                            ...prev,
                            [questionId]: result
                        }));
                    } catch (e) {
                        console.error("解析发现结果失败:", e, fullContent);

                        setDiscoverData(prev => ({
                            ...prev,

                            [questionId]: {
                                relatedQuestions: [],
                                suggestions: [],
                                theme: ""
                            }
                        }));
                    }
                }
            }
        } catch (error) {
            console.error("发现失败:", error);
        } finally {
            setIsDiscovering(prev => ({
                ...prev,
                [questionId]: false
            }));
        }
    };

    const handleCuriosityMap = async () => {
        setIsMapLoading(true);
        setShowCuriosityMap(true);
        setMapData(null);

        try {
            const response = await fetch("/api/curiosity-map", {
                method: "POST"
            });

            if (response.ok) {
                const reader = response.body?.getReader();

                if (reader) {
                    const decoder = new TextDecoder();
                    let fullContent = "";

                    while (true) {
                        const {
                            done,
                            value
                        } = await reader.read();

                        if (done)
                            break;

                        fullContent += decoder.decode(value, {
                            stream: true
                        });
                    }

                    try {
                        let jsonStr = fullContent;
                        const jsonMatch = fullContent.match(/\{[\s\S]*\}/);

                        if (jsonMatch) {
                            jsonStr = jsonMatch[0];
                        }

                        const result = JSON.parse(jsonStr);
                        setMapData(result);
                    } catch (e) {
                        console.error("解析好奇心地图失败:", e, fullContent);
                    }
                }
            } else {
                const errorData = await response.json();
                showToastMessage(errorData.message || "生成失败");
            }
        } catch (error) {
            console.error("生成好奇心地图失败:", error);
            showToastMessage("生成失败，请稍后重试");
        } finally {
            setIsMapLoading(false);
        }
    };

    useEffect(() => {
        if (showExplore) {
            const timer = setTimeout(() => {
                fetchExploreQuestions(exploreSearch);
            }, 300);

            return () => clearTimeout(timer);
        }
    }, [exploreSearch, showExplore]);

    const handleAnalyze = async () => {
        if (questions.length < 2) {
            alert("至少需要2个问题才能分析关联");
            return;
        }

        setShowAnalyze(true);
        setIsAnalyzing(true);
        setAnalyzeContent("");

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    questions
                })
            });

            if (response.ok) {
                const reader = response.body?.getReader();

                if (reader) {
                    const decoder = new TextDecoder();

                    while (true) {
                        const {
                            done,
                            value
                        } = await reader.read();

                        if (done)
                            break;

                        setAnalyzeContent(prev => prev + decoder.decode(value));
                    }
                }
            }
        } catch (error) {
            console.error("分析失败:", error);
            setAnalyzeContent("分析暂时不可用，请稍后重试。");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const fetchFollowups = async (questionId: number) => {
        try {
            const response = await fetch(`/api/followup?questionId=${questionId}`);
            const data = await response.json();

            setQuestionFollowups(prev => ({
                ...prev,
                [questionId]: data.flatList || []
            }));
        } catch (error) {
            console.error("获取追问链失败:", error);
        }
    };

    const handleFollowupResponse = async (followupId: number, response: string) => {
        try {
            await fetch(`/api/followup/${followupId}`, {
                method: "PATCH",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    userResponse: response
                })
            });
        } catch (error) {
            console.error("保存回答失败:", error);
        }
    };

    const handleContinueFollowup = async (questionId: number, parentId: number | null, question: string) => {
        setLoadingFollowupFor(parentId || questionId);

        try {
            const response = await fetch("/api/followup", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    question,
                    questionId,
                    parentId,
                    customPrompt: promptConfig.followupPrompt
                })
            });

            if (response.ok)
                await fetchFollowups(questionId);
        } catch (error) {
            console.error("继续追问失败:", error);
        } finally {
            setLoadingFollowupFor(null);
        }
    };

    useEffect(() => {
        fetchQuestions(selectedDate);
    }, [selectedDate]);

    useEffect(() => {
        fetchStats();
        fetchDailyPrompts();
    }, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
                return;

            switch (e.key) {
            case "n":
            case "N":
                if (!showAddForm) {
                    setShowAddForm(true);
                }

                break;
            case "ArrowLeft":
                navigateDate("prev");
                break;
            case "ArrowRight":
                navigateDate("next");
                break;
            case "Escape":
                if (showAddForm) {
                    setShowAddForm(false);
                    setNewQuestion("");
                }

                break;
            case "t":
            case "T":
                setSelectedDate(new Date());
                break;
            case "?":
                setShowKeyboardHelp(prev => !prev);
                break;
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [showAddForm, selectedDate]);

    const handleAddQuestion = async () => {
        if (!newQuestion.trim())
            return;

        try {
            const response = await fetch("/api/questions", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    date: format(selectedDate, "yyyy-MM-dd"),
                    question: newQuestion.trim()
                })
            });

            if (response.ok) {
                setNewQuestion("");
                setShowAddForm(false);
                fetchQuestions(selectedDate);
                fetchStats();
                showToastMessage("问题已保存");
            }
        } catch (error) {
            console.error("添加问题失败:", error);
            showToastMessage("保存失败，请重试");
        }
    };

    const startEdit = (q: Question) => {
        setEditingId(q.id);

        setEditForm({
            question: q.question,
            my_answer: q.my_answer || "",
            reference_answer: q.reference_answer || ""
        });

        setFocusedQuestion(null);
        setSaveStatus("idle");
    };

    const handleAutoSave = useCallback(async () => {
        if (!editingId)
            return;

        setSaveStatus("saving");

        try {
            const response = await fetch(`/api/questions/${editingId}`, {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(editForm)
            });

            if (response.ok) {
                setSaveStatus("saved");
                fetchQuestions(selectedDate);
                fetchStats();
                setTimeout(() => setSaveStatus("idle"), 3000);
            }
        } catch (error) {
            console.error("自动保存失败:", error);
            setSaveStatus("idle");
        }
    }, [editingId, editForm, selectedDate]);

    useEffect(() => {
        if (editingId && (editForm.question || editForm.my_answer || editForm.reference_answer)) {
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }

            autoSaveTimerRef.current = setTimeout(() => {
                handleAutoSave();
            }, 2000);
        }

        return () => {
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current);
            }
        };
    }, [editForm, editingId, handleAutoSave]);

    const handleSaveEdit = async () => {
        if (!editingId)
            return;

        setSaveStatus("saving");

        try {
            const response = await fetch(`/api/questions/${editingId}`, {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify(editForm)
            });

            if (response.ok) {
                setEditingId(null);
                setSaveStatus("idle");
                fetchQuestions(selectedDate);
                fetchStats();
                showToastMessage("已保存");
            }
        } catch (error) {
            console.error("保存失败:", error);
            showToastMessage("保存失败，请重试");
            setSaveStatus("idle");
        }
    };

    const handleDelete = async (id: number) => {
        try {
            const response = await fetch(`/api/questions/${id}`, {
                method: "DELETE"
            });

            if (response.ok) {
                fetchQuestions(selectedDate);
                fetchStats();
                setDeleteConfirmId(null);
                showToastMessage("已删除");
            }
        } catch (error) {
            console.error("删除失败:", error);
            showToastMessage("删除失败，请重试");
        }
    };

    const navigateDate = (direction: "prev" | "next") => {
        const newDate = direction === "next" ? addDays(selectedDate, 1) : subDays(selectedDate, 1);
        setSelectedDate(newDate);
    };

    const handleSummarize = async () => {
        setIsSummarizing(true);
        setSummaryContent("");
        setSummaryCompleted(false);
        setShowSummary(true);

        try {
            const allQuestions: Question[] = [];

            if (useCustomDateRange) {
                const start = new Date(summaryStartDate);
                const end = new Date(summaryEndDate);
                const daysDiff = differenceInDays(end, start);

                for (let i = 0; i <= daysDiff; i++) {
                    const date = new Date(start);
                    date.setDate(date.getDate() + i);
                    const response = await fetch(`/api/questions?date=${format(date, "yyyy-MM-dd")}`);
                    const data = await response.json();

                    if (data.questions)
                        allQuestions.push(...data.questions);
                }
            } else {
                for (let i = 0; i < summaryDays; i++) {
                    const date = subtractDays(new Date(), i);
                    const response = await fetch(`/api/questions?date=${format(date, "yyyy-MM-dd")}`);
                    const data = await response.json();

                    if (data.questions)
                        allQuestions.push(...data.questions);
                }
            }

            if (allQuestions.length === 0) {
                setSummaryContent("这段时间没有记录任何问题，无法生成总结。");
                setIsSummarizing(false);
                setSummaryCompleted(true);
                return;
            }

            const response = await fetch("/api/summarize", {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    questions: allQuestions,
                    days: summaryDays,
                    customPrompt: promptConfig.systemPrompt
                })
            });

            if (!response.ok)
                throw new Error("总结生成失败");

            const reader = response.body?.getReader();

            if (!reader)
                throw new Error("无法读取响应");

            const decoder = new TextDecoder();

            while (true) {
                const {
                    done,
                    value
                } = await reader.read();

                if (done)
                    break;

                setSummaryContent(prev => prev + decoder.decode(value, {
                    stream: true
                }));
            }
        } catch (error) {
            console.error("总结失败:", error);
            setSummaryContent("总结生成失败，请稍后重试。");
        } finally {
            setIsSummarizing(false);
            setSummaryCompleted(true);
        }
    };

    return (
        <div className="min-h-screen bg-[#FFFEF9]">
            {}
            <div className="fixed inset-0 pointer-events-none">
                <div
                    className="absolute inset-0 bg-gradient-to-b from-[#FFF8EB]/15 via-transparent to-transparent" />
            </div>
            <div className="relative max-w-4xl mx-auto px-6 md:px-10 py-10 md:py-14">
                {}
                {summaryCompleted && !showSummary && summaryContent && <div
                    className="fixed top-6 left-1/2 -translate-x-1/2 z-40"
                    style={{
                        animation: "fadeDown 0.5s cubic-bezier(0.16, 1, 0.3, 1)"
                    }}>
                    <button
                        onClick={() => {
                            setShowSummary(true);
                            setSummaryCompleted(false);
                        }}
                        className="group flex items-center gap-4 px-6 py-3.5 bg-[#FFFEF9]/95 backdrop-blur-sm border border-[#2D2D2D]/[0.04] hover:border-[#2D2D2D]/[0.08] transition-all duration-300"
                        style={{
                            borderRadius: "3px",
                            boxShadow: "0 4px 24px rgba(0,0,0,0.06)"
                        }}>
                        <span
                            className="text-[10px] tracking-[0.12em] uppercase text-[#2D2D2D]/40 group-hover:text-[#2D2D2D]/65 transition-colors">思维总结已完成</span>
                        <svg
                            width="10"
                            height="10"
                            viewBox="0 0 10 10"
                            fill="none"
                            className="text-[#2D2D2D]/25 group-hover:text-[#2D2D2D]/50 transition-colors">
                            <path
                                d="M2 5L5 2L8 5M5 2.5V8"
                                stroke="currentColor"
                                strokeWidth="1.2"
                                strokeLinecap="round"
                                strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>}
                {}
                <header className="flex items-center justify-between mb-8 md:mb-10">
                    <button
                        onClick={() => setShowSettings(true)}
                        className="flex items-center gap-2.5 group"
                        aria-label="打开设置">
                        <div
                            className="w-1 h-1 rounded-full bg-[#2D2D2D] group-hover:scale-150 transition-transform duration-300" />
                        <span
                            className="text-[9px] tracking-[0.15em] uppercase text-[#2D2D2D]/30 group-hover:text-[#2D2D2D]/60 transition-colors duration-300">Curiosity</span>
                    </button>
                    <div className="flex items-center gap-4">
                        {questions.length > 0 && <button
                            onClick={() => setShowShareCard(true)}
                            className="text-[9px] tracking-wider text-[#2D2D2D]/25 hover:text-[#2D2D2D]/60 transition-colors duration-300 flex items-center gap-1"
                            aria-label="分享问题">
                            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true">
                                <path
                                    d="M2 4.5L4.5 2L7 4.5M4.5 2.5V7"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round" />
                            </svg>分享
                                                                                                  </button>}
                        <button
                            onClick={() => {
                                if (isSummarizing || summaryContent)
                                    setShowSummary(true);
                                else
                                    handleSummarize();
                            }}
                            className="text-[9px] tracking-wider text-[#2D2D2D]/25 hover:text-[#2D2D2D]/60 transition-colors duration-300 flex items-center gap-1"
                            aria-label="AI总结">
                            <svg width="9" height="9" viewBox="0 0 9 9" fill="none" aria-hidden="true">
                                <path
                                    d="M2 2.5h5M2 4.5h5M2 6.5h3"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round" />
                            </svg>
                            {isSummarizing ? "总结中..." : "AI总结"}
                        </button>
                        <button
                            onClick={() => setShowSettings(true)}
                            className="text-[9px] tracking-wider text-[#2D2D2D]/25 hover:text-[#2D2D2D]/60 transition-colors duration-300"
                            aria-label="设置">设置
                                                    </button>
                    </div>
                </header>
                <div
                    className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-10 md:gap-14 -mt-[33px]">
                    {}
                    <div>
                        {}
                        <div className="mb-5">
                            <div className="flex items-stretch gap-6 mb-3">
                                <button
                                    onClick={() => navigateDate("prev")}
                                    className="text-[#2D2D2D]/15 hover:text-[#2D2D2D]/50 transition-colors duration-300 py-2 self-end mb-[16px]"
                                    aria-label="前一天">
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                        <path
                                            d="M9 3L5 7L9 11"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round" />
                                    </svg>
                                </button>
                                <div
                                    className="flex-1 text-center py-1 cursor-pointer"
                                    onClick={() => setShowDatePicker(true)}>
                                    <div className="flex items-center justify-center gap-1.5 mb-2 -translate-x-[12px]">
                                        <span className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20">{format(selectedDate, "yyyy")}</span>
                                        {isToday(selectedDate) && <>
                                            <span className="w-0.5 h-0.5 rounded-full bg-[#2D2D2D]/10" />
                                            <span className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20">今天</span>
                                        </>}
                                    </div>
                                    {}
                                    <h1
                                        className="flex items-baseline justify-center text-[#1A1A1A] hover:text-[#2D2D2D]/70 transition-colors duration-300"
                                        style={{
                                            fontFamily: "Georgia, \"Times New Roman\", serif"
                                        }}>
                                        <span className="text-4xl md:text-5xl font-medium translate-x-[3px]">{format(selectedDate, "M")}</span>
                                        <span className="text-[#2D2D2D]/20 mx-1.5 text-xl">·</span>
                                        <span
                                            className="text-2xl md:text-3xl font-light -translate-x-1 translate-y-[28px]"
                                            style={{
                                                fontSize: "48px"
                                            }}>{" "}{format(selectedDate, "d")}</span>
                                    </h1>
                                    {}
                                    <p
                                        className="text-[10px] text-[#2D2D2D]/20 mt-1 tracking-[0.15em] translate-y-[19px]"
                                        style={{
                                            fontFamily: "Georgia, serif",
                                            textDecorationThickness: "0px"
                                        }}>
                                        {format(selectedDate, "EEEE", {
                                            locale: zhCN
                                        })}
                                    </p>
                                </div>
                                <button
                                    onClick={() => navigateDate("next")}
                                    className="text-[#2D2D2D]/15 hover:text-[#2D2D2D]/50 transition-colors duration-300 py-2 self-end mb-[16px]"
                                    aria-label="后一天">
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                        <path
                                            d="M5 3L9 7L5 11"
                                            stroke="currentColor"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round" />
                                    </svg>
                                </button>
                            </div>
                            <div
                                className="h-px bg-gradient-to-r from-transparent via-[#2D2D2D]/6 to-transparent" />
                        </div>
                        {}
                        {!showAddForm ? <div className="space-y-2">
                            <button
                                onClick={() => setShowAddForm(true)}
                                className="w-full group"
                                aria-label="添加新问题">
                                <div
                                    className="flex items-center gap-3 py-3.5 px-5 border border-[#2D2D2D]/5 hover:border-[#2D2D2D]/12 hover:bg-[#2D2D2D]/[0.008] transition-all duration-300"
                                    style={{
                                        borderRadius: "2px"
                                    }}>
                                    {}
                                    <span
                                        className="text-[11px] text-[#2D2D2D]/20 group-hover:text-[#2D2D2D]/40 transition-colors duration-300"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>+</span>
                                    <span
                                        className="text-[10px] text-[#2D2D2D]/40 group-hover:text-[#2D2D2D]/65 tracking-wider transition-colors duration-300">今天好奇什么？</span>
                                </div>
                            </button>
                            {}
                            {hotQuestion && showHotQuestion && <div
                                className="flex items-center gap-3 py-3.5 px-5 border border-[#2D2D2D]/5 hover:border-[#2D2D2D]/12 hover:bg-[#2D2D2D]/[0.008] transition-all duration-300 group animate-fade-in cursor-pointer"
                                style={{
                                    borderRadius: "2px"
                                }}
                                onClick={() => {
                                    setNewQuestion(hotQuestion);
                                    setShowAddForm(true);
                                }}>
                                {}
                                <span
                                    className="text-[11px] text-[#2D2D2D]/20 group-hover:text-[#2D2D2D]/40 transition-colors duration-300"
                                    style={{
                                        fontFamily: "Georgia, serif"
                                    }}>T</span>
                                <div className="flex-1 min-w-0">
                                    <div className="text-[8px] tracking-[0.1em] text-[#2D2D2D]/25 mb-0.5">试试这个</div>
                                    <div
                                        className="text-[10px] text-[#2D2D2D]/40 group-hover:text-[#2D2D2D]/65 transition-colors duration-300 truncate italic"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>{hotQuestion}</div>
                                </div>
                                <button
                                    onClick={e => {
                                        e.stopPropagation();
                                        setShowHotQuestion(false);
                                    }}
                                    className="opacity-0 group-hover:opacity-100 text-[#2D2D2D]/10 hover:text-[#2D2D2D]/30 transition-all duration-300 p-1"
                                    title="关闭">
                                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                                        <path
                                            d="M2 2L6 6M6 2L2 6"
                                            stroke="currentColor"
                                            strokeWidth="1"
                                            strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>}
                        </div> : <div className="mb-6 animate-fade-in">
                            <div
                                className="border border-[#2D2D2D]/8 p-4 bg-[#2D2D2D]/[0.003]"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                <textarea
                                    ref={inputRef}
                                    placeholder="今天好奇什么？写下你的问题..."
                                    value={newQuestion}
                                    onChange={e => setNewQuestion(e.target.value)}
                                    onKeyDown={e => {
                                        if (e.key === "Enter" && !e.shiftKey) {
                                            e.preventDefault();
                                            handleAddQuestion();
                                        }
                                    }}
                                    className="w-full text-[15px] bg-transparent border-0 outline-none resize-none placeholder:text-[#2D2D2D]/15 text-[#1A1A1A] leading-[1.8]"
                                    rows={2} />
                            </div>
                            {}
                            {newQuestion.length === 0 && <div className="flex flex-wrap gap-2 mt-3">
                                {[{
                                    prefix: "为什么",
                                    example: "为什么天空是蓝的？"
                                }, {
                                    prefix: "如果",
                                    example: "如果时间倒流会怎样？"
                                }, {
                                    prefix: "如何",
                                    example: "如何学习一项新技能？"
                                }].map((template, i) => <button
                                    key={i}
                                    onClick={() => setNewQuestion(template.prefix)}
                                    className="px-2.5 py-1 text-[10px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 hover:bg-[#2D2D2D]/[0.02] transition-all duration-300"
                                    style={{
                                        borderRadius: "2px"
                                    }}>
                                    {template.prefix}
                                </button>)}
                            </div>}
                            <div className="flex items-center justify-between mt-3">
                                <div className="flex items-center gap-3">
                                    <span className="text-[9px] text-[#2D2D2D]/20">按 Enter 保存</span>
                                    {newQuestion.length > 0 && <span
                                        className={cn(
                                            "text-[9px] transition-colors duration-300",
                                            newQuestion.length > 200 ? "text-orange-500/60" : "text-[#2D2D2D]/15"
                                        )}>
                                        {newQuestion.length}字
                                                                                                                                              </span>}
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => {
                                            setShowAddForm(false);
                                            setNewQuestion("");
                                        }}
                                        className="text-[10px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 transition-colors duration-300">取消</button>
                                    <button
                                        onClick={handleAddQuestion}
                                        disabled={!newQuestion.trim()}
                                        className="px-4 py-1.5 text-[10px] bg-[#2D2D2D] text-white hover:bg-[#1A1A1A] transition-colors duration-300 disabled:opacity-20 disabled:cursor-not-allowed"
                                        style={{
                                            borderRadius: "2px"
                                        }}>保存</button>
                                </div>
                            </div>
                        </div>}
                        {}
                        {showFollowup && <div
                            className="mb-6 p-4 bg-[#2D2D2D]/[0.008] border border-[#2D2D2D]/5 animate-fade-in"
                            style={{
                                borderRadius: "2px"
                            }}>
                            <div className="flex items-start gap-3">
                                <div
                                    className="w-4 h-4 rounded-full bg-[#2D2D2D]/[0.03] flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span
                                        className="text-[10px] text-[#2D2D2D]/30"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>F</span>
                                </div>
                                <div className="flex-1">
                                    <div
                                        className="text-[8px] tracking-[0.12em] uppercase text-[#2D2D2D]/25 mb-1.5">追问</div>
                                    <p
                                        className="text-[13px] text-[#2D2D2D]/55 leading-[1.8] italic"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>
                                        {followupText}
                                        {isFollowupLoading && <span className="inline-block w-0.5 h-2.5 bg-[#2D2D2D]/30 animate-pulse ml-0.5" />}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowFollowup(false)}
                                    className="text-[#2D2D2D]/15 hover:text-[#2D2D2D]/40 transition-colors duration-300">
                                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                        <path
                                            d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5"
                                            stroke="currentColor"
                                            strokeWidth="1"
                                            strokeLinecap="round" />
                                    </svg>
                                </button>
                            </div>
                        </div>}
                        {}
                        {isLoading ? <div className="space-y-5 py-4">
                            {[1, 2, 3].map(i => <div
                                key={i}
                                className="animate-pulse"
                                style={{
                                    animationDelay: `${i * 0.1}s`
                                }}>
                                <div className="flex items-start gap-4">
                                    <div className="w-4 h-3 bg-[#2D2D2D]/[0.04] rounded-sm" />
                                    <div className="flex-1 space-y-3">
                                        <div
                                            className="h-5 bg-[#2D2D2D]/[0.04] rounded-sm w-3/4"
                                            style={{
                                                animation: "shimmer 1.5s ease-in-out infinite",
                                                animationDelay: `${i * 0.15}s`
                                            }} />
                                        <div className="flex gap-2">
                                            <div className="h-3 bg-[#2D2D2D]/[0.025] rounded-sm w-1/3" />
                                            <div className="h-3 bg-[#2D2D2D]/[0.025] rounded-sm w-1/4" />
                                        </div>
                                    </div>
                                </div>
                            </div>)}
                        </div> : questions.length === 0 ? <div className="text-center py-16">
                            <div
                                className="relative inline-block mb-5 cursor-pointer group"
                                onClick={() => setShowAddForm(true)}>
                                {}
                                <div
                                    className="w-32 h-24 relative opacity-70 group-hover:opacity-100 transition-opacity duration-500 mx-auto overflow-visible">
                                    <svg viewBox="0 0 128 80" className="w-full h-full">
                                        {}
                                        <path
                                            d="M12 68 Q44 44 80 56 Q102 60 116 64"
                                            fill="none"
                                            stroke="rgba(45,45,45,0.04)"
                                            strokeWidth="2"
                                            strokeLinecap="round" />
                                        {}
                                        <line
                                            x1="12"
                                            y1="76"
                                            x2="116"
                                            y2="76"
                                            stroke="rgba(45,45,45,0.03)"
                                            strokeWidth="1"
                                            strokeLinecap="round" />
                                        {}
                                        <g className="animate-sisyphus-stone">
                                            <circle
                                                cx="30"
                                                cy="62"
                                                r="5"
                                                fill="none"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5" />
                                            <text
                                                x="30"
                                                y="65"
                                                fontSize="7"
                                                fill="rgba(45,45,45,0.18)"
                                                textAnchor="middle"
                                                fontFamily="Georgia, serif">Q</text>
                                        </g>
                                        {}
                                        <g className="animate-sisyphus-push">
                                            {}
                                            <line
                                                x1="46"
                                                y1="68"
                                                x2="42"
                                                y2="58"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5"
                                                strokeLinecap="round" />
                                            {}
                                            <circle
                                                cx="41"
                                                cy="55"
                                                r="2.5"
                                                fill="none"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5" />
                                            {}
                                            <line
                                                x1="46"
                                                y1="68"
                                                x2="50"
                                                y2="74"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5"
                                                strokeLinecap="round" />
                                            {}
                                            <line
                                                x1="46"
                                                y1="68"
                                                x2="41"
                                                y2="75"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5"
                                                strokeLinecap="round" />
                                            {}
                                            <line
                                                x1="43"
                                                y1="62"
                                                x2="36"
                                                y2="60"
                                                stroke="rgba(45,45,45,0.12)"
                                                strokeWidth="1.5"
                                                strokeLinecap="round" />
                                            {}
                                            <line
                                                x1="36"
                                                y1="60"
                                                x2="34"
                                                y2="62"
                                                stroke="rgba(45,45,45,0.08)"
                                                strokeWidth="1"
                                                strokeLinecap="round" />
                                        </g>
                                    </svg>
                                </div>
                            </div>
                            <p className="text-[13px] text-[#2D2D2D]/25 mb-0.5">这一天还没有记录</p>
                            <p
                                className="text-[12px] text-[#2D2D2D]/15 italic"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>每一个问题，都是探索的开始</p>
                        </div> : <div className="divide-y divide-[#2D2D2D]/5">
                            {questions.map((q, index) => <div
                                key={q.id}
                                id={`question-${q.id}`}
                                className="relative animate-fade-in"
                                style={{
                                    animationDelay: `${index * 0.05}s`
                                }}>
                                <div
                                    className={cn(
                                        "group py-4 cursor-pointer transition-all duration-300 relative",
                                        focusedQuestion === q.id && "bg-[#2D2D2D]/[0.008] -mx-3 px-3 rounded-sm"
                                    )}
                                    onClick={() => {
                                        if (focusedQuestion !== q.id) {
                                            setFocusedQuestion(q.id);
                                            fetchFollowups(q.id);

                                            if (!discoverData[q.id] && !isDiscovering[q.id]) {
                                                handleDiscover(q.id, q.question);
                                            }
                                        } else {
                                            setFocusedQuestion(null);
                                        }
                                    }}>
                                    {editingId === q.id ? <div className="space-y-4" onClick={e => e.stopPropagation()}>
                                        <input
                                            type="text"
                                            value={editForm.question}
                                            onChange={e => setEditForm({
                                                ...editForm,
                                                question: e.target.value
                                            })}
                                            className="w-full text-lg bg-transparent border-0 outline-none text-[#1A1A1A]" />
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                                            <div>
                                                <label
                                                    className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/25 mb-2 block">我的思考</label>
                                                <textarea
                                                    value={editForm.my_answer}
                                                    onChange={e => setEditForm({
                                                        ...editForm,
                                                        my_answer: e.target.value
                                                    })}
                                                    placeholder="写下你的想法..."
                                                    className="w-full bg-transparent border-0 outline-none resize-none text-[13px] text-[#2D2D2D]/55 placeholder:text-[#2D2D2D]/12 leading-[1.8]"
                                                    rows={3} />
                                            </div>
                                            <div>
                                                <label
                                                    className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/25 mb-2 block">参考回答</label>
                                                <textarea
                                                    value={editForm.reference_answer}
                                                    onChange={e => setEditForm({
                                                        ...editForm,
                                                        reference_answer: e.target.value
                                                    })}
                                                    placeholder="记录找到的答案..."
                                                    className="w-full bg-transparent border-0 outline-none resize-none text-[13px] text-[#2D2D2D]/55 placeholder:text-[#2D2D2D]/12 leading-[1.8]"
                                                    rows={3} />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between pt-1">
                                            {}
                                            <div className="flex items-center gap-2">
                                                {saveStatus === "saving" && <span className="text-[9px] text-[#2D2D2D]/30 flex items-center gap-1.5">
                                                    <span
                                                        className="w-3 h-3 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />保存中...
                                                                                                                                                                                            </span>}
                                                {saveStatus === "saved" && <span className="text-[9px] text-green-600/60 flex items-center gap-1">
                                                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                                                        <path
                                                            d="M2 5L4 7L8 3"
                                                            stroke="currentColor"
                                                            strokeWidth="1.2"
                                                            strokeLinecap="round"
                                                            strokeLinejoin="round" />
                                                    </svg>已自动保存
                                                                                                                                                                                            </span>}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={() => {
                                                        setEditingId(null);
                                                        setSaveStatus("idle");
                                                    }}
                                                    className="text-[9px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 transition-colors duration-300">取消</button>
                                                <button
                                                    onClick={handleSaveEdit}
                                                    className="text-[9px] text-[#2D2D2D]/40 hover:text-[#2D2D2D]/70 transition-colors duration-300">保存</button>
                                            </div>
                                        </div>
                                    </div> : <div>
                                        <div className="flex items-start gap-4">
                                            <span className="text-[9px] text-[#2D2D2D]/12 font-mono mt-1.5 select-none">{String(index + 1).padStart(2, "0")}</span>
                                            <div className="flex-1">
                                                <p className="text-lg md:text-xl text-[#1A1A1A] leading-[1.5]">{q.question}</p>
                                                <div
                                                    className={cn(
                                                        "overflow-hidden transition-all duration-500",
                                                        focusedQuestion === q.id ? "max-h-[600px] opacity-100 mt-5" : "max-h-0 opacity-0"
                                                    )}>
                                                    <div
                                                        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 pt-5 border-t border-[#2D2D2D]/5">
                                                        <div>
                                                            <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">我的思考</div>
                                                            <p className="text-[13px] text-[#2D2D2D]/50 leading-[1.8]">{q.my_answer || <span className="text-[#2D2D2D]/15 italic">尚未记录</span>}</p>
                                                        </div>
                                                        <div>
                                                            <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">参考回答</div>
                                                            <p className="text-[13px] text-[#2D2D2D]/50 leading-[1.8]">{q.reference_answer || <span className="text-[#2D2D2D]/15 italic">尚未记录</span>}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-4 mt-5">
                                                        <button
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                toggleFavorite(q.id);
                                                            }}
                                                            className={cn(
                                                                "text-[9px] flex items-center gap-1 transition-all duration-300",
                                                                favoriteIds.has(q.id) ? "text-amber-500/70" : "text-[#2D2D2D]/25 hover:text-amber-500/50"
                                                            )}
                                                            aria-label={favoriteIds.has(q.id) ? "取消收藏" : "收藏问题"}>
                                                            <svg
                                                                width="10"
                                                                height="10"
                                                                viewBox="0 0 10 10"
                                                                fill={favoriteIds.has(q.id) ? "currentColor" : "none"}
                                                                className="transition-all duration-300">
                                                                <path
                                                                    d="M5 1L6.5 3.5L9.5 4L7.25 6.25L8 9.5L5 8L2 9.5L2.75 6.25L0.5 4L3.5 3.5L5 1Z"
                                                                    stroke="currentColor"
                                                                    strokeWidth="0.8"
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round" />
                                                            </svg>
                                                            {favoriteIds.has(q.id) ? "已收藏" : "收藏"}
                                                        </button>
                                                        <button
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                startEdit(q);
                                                            }}
                                                            className="text-[9px] text-[#2D2D2D]/25 hover:text-[#2D2D2D]/50 transition-colors duration-300">编辑</button>
                                                        <button
                                                            onClick={e => {
                                                                e.stopPropagation();
                                                                setDeleteConfirmId(q.id);
                                                            }}
                                                            className="text-[9px] text-[#2D2D2D]/25 hover:text-red-500/60 transition-colors duration-300">删除</button>
                                                    </div>
                                                    {}
                                                    <div className="mt-5 pt-4 border-t border-[#2D2D2D]/5">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-2">
                                                                <span
                                                                    className="text-[10px] text-[#2D2D2D]/30"
                                                                    style={{
                                                                        fontFamily: "Georgia, serif"
                                                                    }}>F</span>
                                                                <div className="text-[8px] tracking-[0.12em] uppercase text-[#2D2D2D]/20">追问链</div>
                                                            </div>
                                                            {!questionFollowups[q.id]?.length && <button
                                                                onClick={e => {
                                                                    e.stopPropagation();
                                                                    handleContinueFollowup(q.id, null, q.question);
                                                                }}
                                                                disabled={loadingFollowupFor === q.id}
                                                                className="text-[9px] px-3 py-1 bg-[#2D2D2D]/[0.03] text-[#2D2D2D]/40 hover:bg-[#2D2D2D]/[0.06] hover:text-[#2D2D2D]/60 transition-all duration-300 disabled:opacity-50"
                                                                style={{
                                                                    borderRadius: "2px"
                                                                }}>
                                                                {loadingFollowupFor === q.id ? <span className="flex items-center gap-1.5">
                                                                    <span
                                                                        className="w-2.5 h-2.5 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />生成中
                                                                                                                                                                                                                                                      </span> : "开始追问"}
                                                            </button>}
                                                        </div>
                                                        {questionFollowups[q.id]?.map((followup, fIndex) => <div key={followup.id} className="mb-4 last:mb-0">
                                                            {}
                                                            <div className="flex items-start gap-3 group">
                                                                <div className="flex flex-col items-center">
                                                                    <div
                                                                        className="w-5 h-5 rounded-full bg-[#2D2D2D]/[0.03] flex items-center justify-center text-[8px] text-[#2D2D2D]/40 font-medium">
                                                                        {fIndex + 1}
                                                                    </div>
                                                                    {followup.user_response && <div className="w-px h-6 bg-[#2D2D2D]/8 mt-1" />}
                                                                </div>
                                                                <div className="flex-1 pt-0.5">
                                                                    <p className="text-[13px] text-[#2D2D2D]/55 leading-[1.7]">{followup.content}</p>
                                                                </div>
                                                            </div>
                                                            {}
                                                            {followup.user_response ? <div className="flex items-start gap-3 ml-0.5 mt-2">
                                                                <div
                                                                    className="w-5 h-5 rounded-full bg-[#2D2D2D]/[0.06] flex items-center justify-center">
                                                                    <svg
                                                                        width="8"
                                                                        height="8"
                                                                        viewBox="0 0 8 8"
                                                                        fill="none"
                                                                        className="text-[#2D2D2D]/30">
                                                                        <path
                                                                            d="M1.5 4L3 5.5L6.5 2"
                                                                            stroke="currentColor"
                                                                            strokeWidth="1.2"
                                                                            strokeLinecap="round"
                                                                            strokeLinejoin="round" />
                                                                    </svg>
                                                                </div>
                                                                <div className="flex-1 pt-0.5">
                                                                    <p className="text-[13px] text-[#2D2D2D]/40 leading-[1.7]">{followup.user_response}</p>
                                                                </div>
                                                            </div> : <div
                                                                className="flex items-center gap-2 mt-2 ml-6"
                                                                onClick={e => e.stopPropagation()}>
                                                                <input
                                                                    type="text"
                                                                    placeholder="写下你的回答..."
                                                                    className="flex-1 text-[13px] bg-transparent border-b border-[#2D2D2D]/8 outline-none py-1.5 text-[#2D2D2D]/55 placeholder:text-[#2D2D2D]/15 transition-colors duration-300 focus:border-[#2D2D2D]/25"
                                                                    value={followupResponses[followup.id] || ""}
                                                                    onChange={e => setFollowupResponses(prev => ({
                                                                        ...prev,
                                                                        [followup.id]: e.target.value
                                                                    }))}
                                                                    onKeyDown={async e => {
                                                                        if (e.key === "Enter" && followupResponses[followup.id]?.trim()) {
                                                                            await handleFollowupResponse(followup.id, followupResponses[followup.id]);
                                                                            fetchFollowups(q.id);
                                                                            showToastMessage("已保存");
                                                                        }
                                                                    }} />
                                                                <button
                                                                    onClick={async () => {
                                                                        if (followupResponses[followup.id]?.trim()) {
                                                                            await handleFollowupResponse(followup.id, followupResponses[followup.id]);
                                                                            fetchFollowups(q.id);
                                                                            showToastMessage("已保存");
                                                                        }
                                                                    }}
                                                                    className="text-[9px] px-2 py-1 bg-[#2D2D2D]/[0.04] text-[#2D2D2D]/40 hover:bg-[#2D2D2D]/[0.08] hover:text-[#2D2D2D]/60 transition-all duration-300"
                                                                    style={{
                                                                        borderRadius: "2px"
                                                                    }}>保存</button>
                                                            </div>}
                                                            {}
                                                            <button
                                                                onClick={e => {
                                                                    e.stopPropagation();
                                                                    const context = `${q.question} → 追问：${followup.content}${followup.user_response ? ` → 回答：${followup.user_response}` : ""}`;
                                                                    handleContinueFollowup(q.id, followup.id, context);
                                                                }}
                                                                disabled={loadingFollowupFor === followup.id}
                                                                className="text-[8px] text-[#2D2D2D]/15 hover:text-[#2D2D2D]/35 transition-colors duration-300 disabled:opacity-50 mt-2 ml-6 flex items-center gap-1">
                                                                {loadingFollowupFor === followup.id ? <span className="flex items-center gap-1">
                                                                    <span
                                                                        className="w-2 h-2 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />生成中
                                                                                                                                                                                                                                                      </span> : <>
                                                                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                                                                        <path
                                                                            d="M4 1V7M1 4H7"
                                                                            stroke="currentColor"
                                                                            strokeWidth="1"
                                                                            strokeLinecap="round" />
                                                                    </svg>继续追问
                                                                                                                                                                                                                                                      </>}
                                                            </button>
                                                        </div>)}
                                                    </div>
                                                    {}
                                                    <div className="mt-5 pt-4 border-t border-[#2D2D2D]/5">
                                                        <div className="flex items-center justify-between mb-3">
                                                            <div className="flex items-center gap-2">
                                                                {}
                                                                <span
                                                                    className="text-[10px] text-[#2D2D2D]/25"
                                                                    style={{
                                                                        fontFamily: "Georgia, serif"
                                                                    }}>D</span>
                                                                <div className="text-[8px] tracking-[0.12em] uppercase text-[#2D2D2D]/20">发现</div>
                                                            </div>
                                                            {!discoverData[q.id] && <button
                                                                onClick={e => {
                                                                    e.stopPropagation();
                                                                    handleDiscover(q.id, q.question);
                                                                }}
                                                                disabled={isDiscovering[q.id]}
                                                                className="text-[9px] px-3 py-1 bg-[#2D2D2D]/[0.03] text-[#2D2D2D]/40 hover:bg-[#2D2D2D]/[0.06] hover:text-[#2D2D2D]/60 transition-all duration-300 disabled:opacity-50"
                                                                style={{
                                                                    borderRadius: "2px"
                                                                }}>
                                                                {isDiscovering[q.id] ? <span className="flex items-center gap-1.5">
                                                                    <span
                                                                        className="w-2.5 h-2.5 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />探索中
                                                                                                                                                                                                                                                      </span> : "探索关联"}
                                                            </button>}
                                                        </div>
                                                        {isDiscovering[q.id] && !discoverData[q.id] && <div className="flex items-center gap-2 text-[12px] text-[#2D2D2D]/30">
                                                            <span
                                                                className="w-3 h-3 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />正在发现你的好奇心网络...
                                                                                                                                                                                                                        </div>}
                                                        {discoverData[q.id] && <div className="space-y-4 animate-fade-in">
                                                            {}
                                                            {discoverData[q.id].theme && <div className="flex items-center gap-2">
                                                                <span className="text-[9px] text-[#2D2D2D]/25">主题：</span>
                                                                <span
                                                                    className="text-[10px] px-2.5 py-1 bg-[#2D2D2D]/[0.04] text-[#2D2D2D]/50"
                                                                    style={{
                                                                        borderRadius: "2px"
                                                                    }}>
                                                                    {discoverData[q.id].theme}
                                                                </span>
                                                            </div>}
                                                            {}
                                                            {discoverData[q.id].relatedQuestions?.length > 0 && <div>
                                                                <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">你之前问过</div>
                                                                <div className="space-y-2">
                                                                    {discoverData[q.id].relatedQuestions.map((rq: any, ri: number) => <div
                                                                        key={ri}
                                                                        className="flex items-start gap-2 p-2.5 bg-[#2D2D2D]/[0.01] hover:bg-[#2D2D2D]/[0.025] transition-colors duration-300 cursor-pointer group"
                                                                        style={{
                                                                            borderRadius: "2px"
                                                                        }}
                                                                        onClick={e => {
                                                                            e.stopPropagation();

                                                                            if (rq.date) {
                                                                                setSelectedDate(new Date(rq.date));

                                                                                setTimeout(() => {
                                                                                    setFocusedQuestion(rq.id);
                                                                                    fetchFollowups(rq.id);
                                                                                    const el = document.getElementById(`question-${rq.id}`);

                                                                                    if (el) {
                                                                                        el.scrollIntoView({
                                                                                            behavior: "smooth",
                                                                                            block: "center"
                                                                                        });
                                                                                    }
                                                                                }, 300);
                                                                            }
                                                                        }}>
                                                                        <svg
                                                                            width="10"
                                                                            height="10"
                                                                            viewBox="0 0 10 10"
                                                                            fill="none"
                                                                            className="text-[#2D2D2D]/20 mt-0.5 flex-shrink-0">
                                                                            <path
                                                                                d="M2 5L5 2L8 5"
                                                                                stroke="currentColor"
                                                                                strokeWidth="1"
                                                                                strokeLinecap="round"
                                                                                strokeLinejoin="round" />
                                                                        </svg>
                                                                        <div className="flex-1 min-w-0">
                                                                            <p
                                                                                className="text-[11px] text-[#2D2D2D]/60 leading-[1.6] truncate group-hover:text-[#2D2D2D]/80 transition-colors duration-300">
                                                                                {rq.question}
                                                                            </p>
                                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                                <p className="text-[9px] text-[#2D2D2D]/25">{rq.reason}</p>
                                                                                {rq.date && <span className="text-[8px] text-[#2D2D2D]/15">{rq.date}</span>}
                                                                            </div>
                                                                        </div>
                                                                    </div>)}
                                                                </div>
                                                            </div>}
                                                            {}
                                                            {discoverData[q.id].suggestions?.length > 0 && <div>
                                                                <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/20 mb-2">可以探索</div>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {discoverData[q.id].suggestions.map((suggestion: string, si: number) => <button
                                                                        key={si}
                                                                        onClick={e => {
                                                                            e.stopPropagation();
                                                                            setNewQuestion(suggestion);
                                                                            setShowAddForm(true);
                                                                        }}
                                                                        className="text-[10px] px-3 py-1.5 bg-[#2D2D2D]/[0.02] hover:bg-[#2D2D2D]/[0.06] text-[#2D2D2D]/45 hover:text-[#2D2D2D]/70 transition-all duration-300 italic"
                                                                        style={{
                                                                            borderRadius: "2px",
                                                                            fontFamily: "Georgia, serif"
                                                                        }}>
                                                                        {suggestion}
                                                                    </button>)}
                                                                </div>
                                                            </div>}
                                                            {}
                                                            {!discoverData[q.id].relatedQuestions?.length && !discoverData[q.id].suggestions?.length && <div
                                                                className="text-[11px] text-[#2D2D2D]/25 italic leading-[1.8]"
                                                                style={{
                                                                    fontFamily: "Georgia, serif"
                                                                }}>
                                                                <p>这是一个全新的探索方向</p>
                                                                <p className="text-[10px] text-[#2D2D2D]/15 mt-1">—— 或许，它将开启一段新的旅程</p>
                                                            </div>}
                                                        </div>}
                                                    </div>
                                                </div>
                                                {focusedQuestion !== q.id && (q.my_answer || q.reference_answer) && <p
                                                    className="text-[13px] text-[#2D2D2D]/25 mt-2 line-clamp-1 leading-relaxed">{q.my_answer || q.reference_answer}</p>}
                                            </div>
                                            <svg
                                                width="12"
                                                height="12"
                                                viewBox="0 0 12 12"
                                                fill="none"
                                                className={cn(
                                                    "text-[#2D2D2D]/10 transition-transform duration-300 shrink-0 mt-2",
                                                    focusedQuestion === q.id && "rotate-180"
                                                )}>
                                                <path
                                                    d="M3.5 4L6 7L8.5 4"
                                                    stroke="currentColor"
                                                    strokeWidth="1.5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round" />
                                            </svg>
                                        </div>
                                    </div>}
                                </div>
                            </div>)}
                        </div>}
                        {}
                        {questions.length > 0 && <footer className="mt-12 pt-6 border-t border-[#2D2D2D]/5">
                            <div
                                className="flex items-center justify-center gap-3 text-[9px] tracking-[0.08em] text-[#2D2D2D]/25">
                                <span>{questions.length} question{questions.length !== 1 ? 's' : ''}</span>
                                <span className="w-0.5 h-0.5 rounded-full bg-[#2D2D2D]/10" />
                                <span>{questions.filter(q => q.my_answer).length} thought{questions.filter(q => q.my_answer).length !== 1 ? 's' : ''}</span>
                            </div>
                        </footer>}
                    </div>
                    {}
                    <aside className="hidden md:block">
                        <div className="sticky top-10 space-y-5">
                            <HeatmapCalendar
                                stats={dayStats.stats}
                                selectedDate={selectedDate}
                                onSelectDate={setSelectedDate}
                                streak={dayStats.streak}
                                totalQuestions={dayStats.totalQuestions}
                                thoughtQuestions={dayStats.thoughtQuestions} />
                            <button
                                onClick={() => {
                                    setShowExplore(true);
                                    fetchExploreQuestions();
                                }}
                                className="w-full py-3.5 px-5 border border-[#2D2D2D]/5 hover:border-[#2D2D2D]/12 hover:bg-[#2D2D2D]/[0.008] transition-all duration-300 text-left group"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="text-[10px] text-[#2D2D2D]/40 group-hover:text-[#2D2D2D]/65 tracking-wider transition-colors duration-300">探索问题库</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span
                                            className="text-[9px] text-[#2D2D2D]/20 group-hover:text-[#2D2D2D]/40 transition-colors duration-300">{exploreTotal || ""}</span>
                                        <svg
                                            width="8"
                                            height="8"
                                            viewBox="0 0 8 8"
                                            fill="none"
                                            className="text-[#2D2D2D]/15 group-hover:text-[#2D2D2D]/35 transition-colors duration-300">
                                            <path
                                                d="M2 4L5 1M5 1V7M5 1L8 4"
                                                stroke="currentColor"
                                                strokeWidth="1"
                                                strokeLinecap="round"
                                                strokeLinejoin="round" />
                                        </svg>
                                    </div>
                                </div>
                            </button>
                            {}
                            {dayStats.totalQuestions >= 3 ? <button
                                onClick={handleCuriosityMap}
                                disabled={isMapLoading}
                                className="w-full py-3.5 px-5 border border-[#2D2D2D]/5 hover:border-[#2D2D2D]/12 hover:bg-[#2D2D2D]/[0.008] transition-all duration-300 text-left group disabled:opacity-50"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <span
                                            className="text-[10px] text-[#2D2D2D]/40 group-hover:text-[#2D2D2D]/65 tracking-wider transition-colors duration-300">好奇心地图</span>
                                    </div>
                                    {isMapLoading ? <span
                                        className="w-3 h-3 border border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" /> : <svg
                                        width="8"
                                        height="8"
                                        viewBox="0 0 8 8"
                                        fill="none"
                                        className="text-[#2D2D2D]/15 group-hover:text-[#2D2D2D]/35 transition-colors duration-300">
                                        <path
                                            d="M2 4L5 1M5 1V7M5 1L8 4"
                                            stroke="currentColor"
                                            strokeWidth="1"
                                            strokeLinecap="round"
                                            strokeLinejoin="round" />
                                    </svg>}
                                </div>
                            </button> : <div
                                className="w-full py-3.5 px-5 border border-[#2D2D2D]/5 text-left opacity-40"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                <div className="flex items-center gap-3">
                                    {}
                                    <span
                                        className="text-[11px] text-[#2D2D2D]/25"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>M</span>
                                    <div>
                                        <span className="text-[10px] text-[#2D2D2D]/30">好奇心地图</span>
                                        <p className="text-[8px] text-[#2D2D2D]/20 mt-0.5">再记录 {3 - dayStats.totalQuestions}个问题即可解锁
                                                                                                                                                          </p>
                                    </div>
                                </div>
                            </div>}
                        </div>
                    </aside>
                </div>
            </div>
            {}
            <div className="md:hidden px-6 pb-10">
                <HeatmapCalendar
                    stats={dayStats.stats}
                    selectedDate={selectedDate}
                    onSelectDate={setSelectedDate}
                    streak={dayStats.streak}
                    totalQuestions={dayStats.totalQuestions}
                    thoughtQuestions={dayStats.thoughtQuestions} />
            </div>
            {}
            <SettingsPanel
                isOpen={showSettings}
                onClose={() => setShowSettings(false)}
                promptConfig={promptConfig}
                onSavePrompt={handleSavePrompt}
                onResetPrompt={handleResetPrompt} />
            {}
            {showExplore && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.7)",
                    backdropFilter: "blur(20px)"
                }}
                onClick={() => {
                    setShowExplore(false);
                    setExploreSearch("");
                }}>
                <div
                    className="w-full max-w-2xl max-h-[80vh] bg-[#FFFEF9] overflow-hidden animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div
                        className="flex items-center justify-between px-8 py-5 border-b border-[#2D2D2D]/5">
                        <div className="flex items-center gap-3">
                            <span
                                className="text-sm tracking-wide text-[#2D2D2D]/70"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>问题库</span>
                            <span className="text-[9px] text-[#2D2D2D]/30">共 {exploreTotal}个问题</span>
                        </div>
                        <button
                            onClick={() => {
                                setShowExplore(false);
                                setExploreSearch("");
                            }}
                            className="text-[#2D2D2D]/30 hover:text-[#2D2D2D]/70 transition-colors duration-300">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path
                                    d="M4 4L12 12M12 4L4 12"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round" /></svg>
                        </button>
                    </div>
                    {}
                    <div className="px-8 py-4 border-b border-[#2D2D2D]/5">
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="搜索问题..."
                                value={exploreSearch}
                                onChange={e => setExploreSearch(e.target.value)}
                                className="w-full py-2.5 px-4 pr-10 text-[13px] bg-[#2D2D2D]/[0.02] border border-[#2D2D2D]/8 focus:border-[#2D2D2D]/20 outline-none transition-colors duration-300 text-[#2D2D2D]/70 placeholder:text-[#2D2D2D]/25"
                                style={{
                                    borderRadius: "2px"
                                }} />
                            {isExploreSearching && <div
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin" />}
                        </div>
                    </div>
                    <div className="p-6 overflow-y-auto max-h-[50vh]">
                        {exploreQuestions.length === 0 && !isExploreSearching ? <div className="text-center py-12 text-[#2D2D2D]/30">
                            <p className="text-sm">暂无问题</p>
                            {exploreSearch && <p className="text-xs mt-2">没有找到匹配 "{exploreSearch}" 的问题</p>}
                        </div> : <div className="space-y-1">
                            {exploreQuestions.map((q, i) => <div
                                key={q.id}
                                className="py-4 px-5 hover:bg-[#2D2D2D]/[0.015] cursor-pointer transition-colors duration-200 group"
                                onClick={() => {
                                    setNewQuestion(q.question);
                                    setShowExplore(false);
                                    setExploreSearch("");
                                    setShowAddForm(true);
                                }}>
                                <p
                                    className="text-sm text-[#2D2D2D]/70 leading-[1.7] group-hover:text-[#2D2D2D] transition-colors duration-200">{q.question}</p>
                                <p className="text-[9px] text-[#2D2D2D]/25 mt-1.5">{q.date}</p>
                            </div>)}
                        </div>}
                    </div>
                </div>
            </div>}
            {}
            {showSummary && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.7)",
                    backdropFilter: "blur(20px)"
                }}
                onClick={() => setShowSummary(false)}>
                <div
                    className="w-full max-w-2xl max-h-[80vh] bg-[#FFFEF9] overflow-hidden animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div
                        className="flex items-center justify-between px-8 py-5 border-b border-[#2D2D2D]/5">
                        <div className="flex items-center gap-3">
                            {}
                            <span
                                className="text-[13px] text-[#2D2D2D]/50"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>S</span>
                            <span
                                className="text-sm tracking-wide text-[#2D2D2D]/70"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>思维总结</span>
                            {isSummarizing && <span className="text-[9px] text-[#2D2D2D]/30">后台运行中...</span>}
                        </div>
                        <button
                            onClick={() => setShowSummary(false)}
                            className="text-[#2D2D2D]/30 hover:text-[#2D2D2D]/70 transition-colors duration-300">
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path
                                    d="M4 4L10 10M10 4L4 10"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round" /></svg>
                        </button>
                    </div>
                    <div className="px-8 py-4 border-b border-[#2D2D2D]/5">
                        <div className="flex items-center gap-5 mb-3">
                            <span className="text-[10px] text-[#2D2D2D]/40 tracking-wider">回顾时间</span>
                            <div className="flex gap-2">
                                {[7, 14, 30].map(days => <button
                                    key={days}
                                    onClick={() => {
                                        setSummaryDays(days);
                                        setUseCustomDateRange(false);
                                    }}
                                    className={cn(
                                        "px-4 py-1.5 text-[10px] transition-all duration-300",
                                        !useCustomDateRange && summaryDays === days ? "bg-[#2D2D2D] text-white" : "bg-[#2D2D2D]/5 text-[#2D2D2D]/50 hover:bg-[#2D2D2D]/10"
                                    )}
                                    style={{
                                        borderRadius: "2px"
                                    }}>{days}天</button>)}
                                <button
                                    onClick={() => setUseCustomDateRange(true)}
                                    className={cn(
                                        "px-4 py-1.5 text-[10px] transition-all duration-300",
                                        useCustomDateRange ? "bg-[#2D2D2D] text-white" : "bg-[#2D2D2D]/5 text-[#2D2D2D]/50 hover:bg-[#2D2D2D]/10"
                                    )}
                                    style={{
                                        borderRadius: "2px"
                                    }}>自定义</button>
                            </div>
                        </div>
                        {useCustomDateRange && <div className="flex items-center gap-3 text-xs text-[#2D2D2D]/50">
                            <input
                                type="date"
                                value={summaryStartDate}
                                onChange={e => setSummaryStartDate(e.target.value)}
                                max={summaryEndDate}
                                className="px-3 py-1.5 border border-[#2D2D2D]/8 bg-transparent text-[#2D2D2D] focus:outline-none focus:border-[#2D2D2D]/25 transition-colors duration-300"
                                style={{
                                    borderRadius: "2px"
                                }} />
                            <span className="text-[#2D2D2D]/30">至</span>
                            <input
                                type="date"
                                value={summaryEndDate}
                                onChange={e => setSummaryEndDate(e.target.value)}
                                min={summaryStartDate}
                                max={format(new Date(), "yyyy-MM-dd")}
                                className="px-3 py-1.5 border border-[#2D2D2D]/8 bg-transparent text-[#2D2D2D] focus:outline-none focus:border-[#2D2D2D]/25 transition-colors duration-300"
                                style={{
                                    borderRadius: "2px"
                                }} />
                        </div>}
                    </div>
                    <div className="p-8 overflow-y-auto max-h-[60vh]">
                        {isSummarizing && !summaryContent ? <div className="flex flex-col items-center justify-center py-20">
                            <div
                                className="w-6 h-6 border-2 border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin mb-4" />
                            <p className="text-sm text-[#2D2D2D]/40">正在分析你的好奇心...</p>
                        </div> : <div className="prose prose-sm max-w-none text-[#2D2D2D]/70">
                            {summaryContent.split("\n").map((line, i) => {
                                if (line.startsWith("## ")) return (
                                    <h2
                                        key={i}
                                        className="text-lg text-[#1A1A1A] mt-8 mb-4 first:mt-0"
                                        style={{
                                            fontFamily: "Georgia, serif"
                                        }}>{line.replace("## ", "")}</h2>
                                );

                                if (line.startsWith("- ") || line.startsWith("• "))
                                    return <li key={i} className="ml-4 text-sm leading-[1.8]">{line.replace(/^[-•] /, "")}</li>;

                                if (/^\d+\.\s/.test(line))
                                    return <li key={i} className="ml-4 text-sm leading-[1.8] list-decimal">{line.replace(/^\d+\.\s/, "")}</li>;

                                if (line.trim())
                                    return <p key={i} className="text-sm leading-[1.8] mb-4">{line}</p>;

                                return null;
                            })}
                            {isSummarizing && <span className="inline-block w-0.5 h-4 bg-[#2D2D2D]/60 animate-pulse ml-0.5" />}
                        </div>}
                        {!isSummarizing && summaryContent && questions.length >= 2 && <div className="mt-10 pt-8 border-t border-[#2D2D2D]/8">
                            <button
                                onClick={handleAnalyze}
                                disabled={isAnalyzing}
                                className="text-[10px] text-[#D4A574] hover:text-[#D4A574]/80 transition-colors duration-300 disabled:opacity-50 tracking-wider">
                                {isAnalyzing ? "分析中..." : "A 分析问题关联"}
                            </button>
                            {showAnalyze && <div
                                className="mt-5 p-5 bg-[#D4A574]/[0.04] border border-[#D4A574]/10"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                <div className="text-[9px] tracking-[0.15em] uppercase text-[#D4A574]/50 mb-3">问题关联</div>
                                <div className="text-sm text-[#2D2D2D]/65 leading-[1.8] whitespace-pre-wrap">
                                    {analyzeContent}
                                    {isAnalyzing && <span className="inline-block w-0.5 h-3 bg-[#D4A574]/60 animate-pulse ml-0.5" />}
                                </div>
                            </div>}
                        </div>}
                    </div>
                </div>
            </div>}
            {}
            {showShareCard && <ShareCard questions={questions} onClose={() => setShowShareCard(false)} />}
            {}
            {showCuriosityMap && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.7)",
                    backdropFilter: "blur(20px)"
                }}
                onClick={() => setShowCuriosityMap(false)}>
                <div
                    className="w-full max-w-2xl max-h-[85vh] bg-[#FFFEF9] overflow-hidden animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div
                        className="flex items-center justify-between px-8 py-5 border-b border-[#2D2D2D]/5">
                        <div className="flex items-center gap-3">
                            <span
                                className="text-sm tracking-wide text-[#2D2D2D]/70"
                                style={{
                                    fontFamily: "Georgia, serif"
                                }}>好奇心地图</span>
                            {isMapLoading && <span className="text-[9px] text-[#2D2D2D]/30">分析中...</span>}
                        </div>
                        <button
                            onClick={() => setShowCuriosityMap(false)}
                            className="text-[#2D2D2D]/30 hover:text-[#2D2D2D]/70 transition-colors duration-300">
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path
                                    d="M4 4L12 12M12 4L4 12"
                                    stroke="currentColor"
                                    strokeWidth="1.2"
                                    strokeLinecap="round" /></svg>
                        </button>
                    </div>
                    <div className="p-8 overflow-y-auto max-h-[70vh]">
                        {isMapLoading && !mapData ? <div className="flex flex-col items-center justify-center py-16">
                            <div
                                className="w-8 h-8 border-2 border-[#2D2D2D]/15 border-t-[#2D2D2D]/50 rounded-full animate-spin mb-4" />
                            <p className="text-sm text-[#2D2D2D]/40">正在分析你的好奇心网络...</p>
                        </div> : mapData ? <div className="space-y-8">
                            {}
                            <div>
                                <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/30 mb-4">探索主题</div>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {mapData.themes?.map((theme, i) => <div
                                        key={i}
                                        className="p-4 bg-[#2D2D2D]/[0.015] hover:bg-[#2D2D2D]/[0.03] transition-colors duration-300 cursor-pointer group"
                                        style={{
                                            borderRadius: "3px"
                                        }}>
                                        <div className="flex items-center gap-2 mb-2">
                                            {}
                                            <span
                                                className="text-[11px] text-[#2D2D2D]/30 group-hover:text-[#2D2D2D]/50 transition-colors duration-300"
                                                style={{
                                                    fontFamily: "Georgia, serif"
                                                }}>
                                                {theme.name?.charAt(0) || "T"}
                                            </span>
                                            <span
                                                className="text-[11px] text-[#2D2D2D]/70 group-hover:text-[#2D2D2D]/90 transition-colors duration-300">{theme.name}</span>
                                        </div>
                                        <p className="text-[10px] text-[#2D2D2D]/35 leading-[1.6]">{theme.description}</p>
                                        <div className="flex items-center gap-1 mt-2">
                                            <span className="text-[9px] text-[#2D2D2D]/20">{theme.questionIds?.length || 0}个问题</span>
                                        </div>
                                    </div>)}
                                </div>
                            </div>
                            {}
                            {mapData.insights?.length > 0 && <div>
                                <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/30 mb-4">洞察</div>
                                <div className="space-y-3">
                                    {mapData.insights.map((insight, i) => <div
                                        key={i}
                                        className="flex items-start gap-3 py-3 border-b border-[#2D2D2D]/5 last:border-0">
                                        {}
                                        <div className="w-px h-4 bg-[#2D2D2D]/10 mt-1 flex-shrink-0" />
                                        <p className="text-[13px] text-[#2D2D2D]/60 leading-[1.7]">{insight}</p>
                                    </div>)}
                                </div>
                            </div>}
                            {}
                            {mapData.nextSteps?.length > 0 && <div>
                                <div className="text-[8px] tracking-[0.15em] uppercase text-[#2D2D2D]/30 mb-4">建议探索</div>
                                <div className="flex flex-wrap gap-2">
                                    {mapData.nextSteps.map((step, i) => <button
                                        key={i}
                                        onClick={() => {
                                            setShowCuriosityMap(false);
                                            setNewQuestion(step);
                                            setShowAddForm(true);
                                        }}
                                        className="text-[11px] px-4 py-2 bg-[#2D2D2D]/[0.02] hover:bg-[#2D2D2D]/[0.06] text-[#2D2D2D]/50 hover:text-[#2D2D2D]/70 transition-all duration-300 italic"
                                        style={{
                                            borderRadius: "2px",
                                            fontFamily: "Georgia, serif"
                                        }}>
                                        {step}
                                    </button>)}
                                </div>
                            </div>}
                        </div> : <div className="text-center py-16">
                            <p className="text-sm text-[#2D2D2D]/30">生成失败，请稍后重试</p>
                        </div>}
                    </div>
                </div>
            </div>}
            {}
            {showWelcome && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-6"
                style={{
                    background: "rgba(20, 18, 15, 0.75)",
                    backdropFilter: "blur(24px)"
                }}
                onClick={() => setShowWelcome(false)}>
                <div
                    className="w-full max-w-md bg-[#FFFEF9] overflow-hidden animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 1px 2px rgba(0,0,0,0.02), 0 4px 8px rgba(0,0,0,0.04), 0 16px 32px rgba(0,0,0,0.06)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div className="p-10 text-center">
                        {}
                        <div className="w-28 h-20 mx-auto mb-6 opacity-70 overflow-visible">
                            <svg viewBox="0 0 128 80" className="w-full h-full">
                                {}
                                <path
                                    d="M12 68 Q44 44 80 56 Q102 60 116 64"
                                    fill="none"
                                    stroke="rgba(45,45,45,0.04)"
                                    strokeWidth="2"
                                    strokeLinecap="round" />
                                {}
                                <line
                                    x1="12"
                                    y1="76"
                                    x2="116"
                                    y2="76"
                                    stroke="rgba(45,45,45,0.03)"
                                    strokeWidth="1"
                                    strokeLinecap="round" />
                                {}
                                <g className="animate-sisyphus-stone">
                                    <circle
                                        cx="30"
                                        cy="62"
                                        r="5"
                                        fill="none"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5" />
                                    <text
                                        x="30"
                                        y="65"
                                        fontSize="7"
                                        fill="rgba(45,45,45,0.18)"
                                        textAnchor="middle"
                                        fontFamily="Georgia, serif">Q</text>
                                </g>
                                {}
                                <g className="animate-sisyphus-push">
                                    {}
                                    <line
                                        x1="46"
                                        y1="68"
                                        x2="42"
                                        y2="58"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5"
                                        strokeLinecap="round" />
                                    {}
                                    <circle
                                        cx="41"
                                        cy="55"
                                        r="2.5"
                                        fill="none"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5" />
                                    {}
                                    <line
                                        x1="46"
                                        y1="68"
                                        x2="50"
                                        y2="74"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5"
                                        strokeLinecap="round" />
                                    {}
                                    <line
                                        x1="46"
                                        y1="68"
                                        x2="41"
                                        y2="75"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5"
                                        strokeLinecap="round" />
                                    {}
                                    <line
                                        x1="43"
                                        y1="62"
                                        x2="36"
                                        y2="60"
                                        stroke="rgba(45,45,45,0.12)"
                                        strokeWidth="1.5"
                                        strokeLinecap="round" />
                                    {}
                                    <line
                                        x1="36"
                                        y1="60"
                                        x2="34"
                                        y2="62"
                                        stroke="rgba(45,45,45,0.08)"
                                        strokeWidth="1"
                                        strokeLinecap="round" />
                                </g>
                            </svg>
                        </div>
                        <h1
                            className="text-xl text-[#1A1A1A] mb-2"
                            style={{
                                fontFamily: "Georgia, serif"
                            }}>好奇心日记</h1>
                        <p className="text-[11px] text-[#2D2D2D]/35 mb-8 tracking-wide">记录每一个好奇，发现思考的轨迹</p>
                        <div className="space-y-4 text-left mb-8">
                            {[{
                                text: "记录你的好奇心问题"
                            }, {
                                text: "写下思考，发现灵感"
                            }, {
                                text: "AI追问，深入探索"
                            }, {
                                text: "回顾总结，看见成长"
                            }].map((item, i) => <div key={i} className="flex items-center gap-3 py-2">
                                {}
                                <div className="w-1 h-1 rounded-full bg-[#2D2D2D]/15" />
                                <span className="text-[13px] text-[#2D2D2D]/55">{item.text}</span>
                            </div>)}
                        </div>
                        <button
                            onClick={() => setShowWelcome(false)}
                            className="w-full py-3.5 text-[11px] bg-[#2D2D2D] text-white hover:bg-[#1A1A1A] transition-colors duration-300 tracking-wider"
                            style={{
                                borderRadius: "2px"
                            }}>开始探索
                                                                                                  </button>
                    </div>
                    <div className="px-10 py-4 border-t border-[#2D2D2D]/5 text-center">
                        <p
                            className="text-[9px] text-[#2D2D2D]/25 italic"
                            style={{
                                fontFamily: "Georgia, serif"
                            }}>"每一个问题，都是探索的开始"
                                                                                                  </p>
                    </div>
                </div>
            </div>}
            {}
            {showToast && <div
                className="fixed bottom-8 left-1/2 z-50"
                style={{
                    animation: "toastEnter 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards"
                }}>
                <div
                    className="flex items-center gap-2.5 px-5 py-2.5 bg-[#2D2D2D] text-white text-[11px] tracking-wide"
                    style={{
                        borderRadius: "2px",
                        boxShadow: "0 4px 20px rgba(0,0,0,0.15)"
                    }}>
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path
                            d="M2.5 6L5 8.5L9.5 4"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round" />
                    </svg>
                    <span>{toastMessage}</span>
                </div>
            </div>}
            {}
            {deleteConfirmId && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.6)",
                    backdropFilter: "blur(8px)"
                }}
                onClick={() => setDeleteConfirmId(null)}>
                <div
                    className="w-full max-w-xs bg-[#FFFEF9] p-6 animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 16px 48px rgba(0,0,0,0.12)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <p className="text-sm text-[#2D2D2D]/70 mb-5 text-center">确定要删除这个问题吗？</p>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setDeleteConfirmId(null)}
                            className="flex-1 py-2.5 text-[10px] bg-[#2D2D2D]/5 text-[#2D2D2D]/60 hover:bg-[#2D2D2D]/10 transition-colors duration-300"
                            style={{
                                borderRadius: "2px"
                            }}>取消</button>
                        <button
                            onClick={() => handleDelete(deleteConfirmId)}
                            className="flex-1 py-2.5 text-[10px] bg-red-500/90 text-white hover:bg-red-500 transition-colors duration-300"
                            style={{
                                borderRadius: "2px"
                            }}>删除</button>
                    </div>
                </div>
            </div>}
            {}
            {showDatePicker && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.6)",
                    backdropFilter: "blur(8px)"
                }}
                onClick={() => setShowDatePicker(false)}>
                <div
                    className="w-full max-w-xs bg-[#FFFEF9] p-6 animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 16px 48px rgba(0,0,0,0.12)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div className="text-center mb-4">
                        <p
                            className="text-[10px] tracking-[0.15em] uppercase text-[#2D2D2D]/30 mb-2">选择日期</p>
                    </div>
                    <input
                        type="date"
                        value={format(selectedDate, "yyyy-MM-dd")}
                        onChange={e => {
                            setSelectedDate(new Date(e.target.value));
                            setShowDatePicker(false);
                        }}
                        max={format(new Date(), "yyyy-MM-dd")}
                        className="w-full px-4 py-3 text-sm bg-[#2D2D2D]/[0.02] border border-[#2D2D2D]/8 focus:border-[#2D2D2D]/20 outline-none transition-colors duration-300 text-center"
                        style={{
                            borderRadius: "2px"
                        }}
                        autoFocus />
                    <div className="flex items-center gap-3 mt-4">
                        <button
                            onClick={() => {
                                setSelectedDate(new Date());
                                setShowDatePicker(false);
                            }}
                            className="flex-1 py-2.5 text-[10px] bg-[#2D2D2D]/5 text-[#2D2D2D]/60 hover:bg-[#2D2D2D]/10 transition-colors duration-300"
                            style={{
                                borderRadius: "2px"
                            }}>今天</button>
                        <button
                            onClick={() => setShowDatePicker(false)}
                            className="flex-1 py-2.5 text-[10px] bg-[#2D2D2D] text-white hover:bg-[#1A1A1A] transition-colors duration-300"
                            style={{
                                borderRadius: "2px"
                            }}>确定</button>
                    </div>
                </div>
            </div>}
            {}
            {showKeyboardHelp && <div
                className="fixed inset-0 z-50 flex items-center justify-center p-4"
                style={{
                    background: "rgba(20, 18, 15, 0.6)",
                    backdropFilter: "blur(8px)"
                }}
                onClick={() => setShowKeyboardHelp(false)}>
                <div
                    className="w-full max-w-sm bg-[#FFFEF9] p-6 animate-fade-in"
                    style={{
                        borderRadius: "3px",
                        boxShadow: "0 16px 48px rgba(0,0,0,0.12)"
                    }}
                    onClick={e => e.stopPropagation()}>
                    <div className="text-center mb-5">
                        <p
                            className="text-sm text-[#2D2D2D]/70"
                            style={{
                                fontFamily: "Georgia, serif"
                            }}>键盘快捷键</p>
                    </div>
                    <div className="space-y-3">
                        {[{
                            key: "N",
                            desc: "新建问题"
                        }, {
                            key: "← →",
                            desc: "切换日期"
                        }, {
                            key: "T",
                            desc: "回到今天"
                        }, {
                            key: "Esc",
                            desc: "关闭/取消"
                        }, {
                            key: "?",
                            desc: "显示帮助"
                        }].map((item, i) => <div
                            key={i}
                            className="flex items-center justify-between py-2 border-b border-[#2D2D2D]/5 last:border-0">
                            <span className="text-[12px] text-[#2D2D2D]/50">{item.desc}</span>
                            <kbd
                                className="px-2 py-0.5 text-[10px] bg-[#2D2D2D]/5 text-[#2D2D2D]/40 font-mono"
                                style={{
                                    borderRadius: "2px"
                                }}>
                                {item.key}
                            </kbd>
                        </div>)}
                    </div>
                    <button
                        onClick={() => setShowKeyboardHelp(false)}
                        className="w-full mt-5 py-2.5 text-[10px] bg-[#2D2D2D] text-white hover:bg-[#1A1A1A] transition-colors duration-300"
                        style={{
                            borderRadius: "2px"
                        }}>知道了</button>
                </div>
            </div>}
            {}
            <style jsx global>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeDown { from { opacity: 0; transform: translateY(-12px); } to { opacity: 1; transform: translateY(0); } }
        .animate-fade-in { animation: fadeUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>
        </div>
    );
}