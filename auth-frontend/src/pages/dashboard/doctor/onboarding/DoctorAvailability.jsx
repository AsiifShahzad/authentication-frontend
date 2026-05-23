import { useState } from "react";
import {
  Card, Switch, TimePicker, Select, Button,
  Typography, Tag, Divider, Radio, InputNumber,
} from "antd";
import {
  ClockCircleOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate } from "react-router-dom";
import { authActions, useAuthStore } from "../../../../store/authStore";
import { useNotifications } from "../../../../store/notificationStore";
import { updateDoctorAvailabilityStep } from "../../../../services/doctorApi";
import { getDoctorOnboardingPath } from "../../../../utils/routeHelpers";

const { Title, Text } = Typography;

const DAYS = [
  { key: "monday",    label: "Monday" },
  { key: "tuesday",   label: "Tuesday" },
  { key: "wednesday", label: "Wednesday" },
  { key: "thursday",  label: "Thursday" },
  { key: "friday",    label: "Friday" },
  { key: "saturday",  label: "Saturday" },
  { key: "sunday",    label: "Sunday" },
];

const SESSION_OPTIONS = [
  { value: 15,  label: "15 minutes" },
  { value: 20,  label: "20 minutes" },
  { value: 30,  label: "30 minutes" },
  { value: 45,  label: "45 minutes" },
  { value: 60,  label: "1 hour" },
  { value: 90,  label: "1.5 hours" },
  { value: 120, label: "2 hours" },
];

const DEFAULT_DAY = {
  enabled:          false,
  startTime:        null,
  endTime:          null,
  breakStart:       null,
  breakEnd:         null,
  breakAfterSession: null, // minutes — new field
};

const toMinutes = (time) => {
  if (!time) return 0;
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

const calculateSlots = (day, sessionDuration) => {
  if (!day.enabled || !day.startTime || !day.endTime) return 0;
  const total = toMinutes(day.endTime) - toMinutes(day.startTime);
  const breakMins =
    day.breakStart && day.breakEnd
      ? toMinutes(day.breakEnd) - toMinutes(day.breakStart)
      : 0;
  const effectiveSession = sessionDuration + (day.breakAfterSession || 0);
  return Math.max(0, Math.floor((total - breakMins) / effectiveSession));
};

const fmt   = (time)     => (time      ? dayjs(time, "HH:mm") : null);
const toStr = (dayjsVal) => (dayjsVal  ? dayjsVal.format("HH:mm") : null);

export default function DoctorAvailability() {
  const navigate = useNavigate();
  const [loading, setLoading]               = useState(false);
  const [scheduleMode, setScheduleMode]     = useState("per_day"); // NEW: per_day | per_week
  const { showSuccess, showError }          = useNotifications();
  const user = useAuthStore((s) => s.user);

  const savedAvailability = user?.doctorProfile?.availability;

  const [sessionDuration, setSessionDuration] = useState(
    savedAvailability?.sessionDuration || 30
  );

  const [schedule, setSchedule] = useState(() => {
    const initial = {};
    DAYS.forEach(({ key }) => {
      const saved = savedAvailability?.weeklySchedule?.[key];
      initial[key] = saved
        ? {
            enabled:           saved.enabled           ?? false,
            startTime:         saved.startTime         ?? null,
            endTime:           saved.endTime           ?? null,
            breakStart:        saved.breakStart        ?? null,
            breakEnd:          saved.breakEnd          ?? null,
            breakAfterSession: saved.breakAfterSession ?? null,
          }
        : { ...DEFAULT_DAY };
    });
    return initial;
  });

  // per-week template state — single day config applied to all enabled days
  const [weekTemplate, setWeekTemplate] = useState({
    startTime:         "09:00",
    endTime:           "17:00",
    breakStart:        null,
    breakEnd:          null,
    breakAfterSession: null,
  });

  // which days are enabled in per-week mode
  const [weekEnabledDays, setWeekEnabledDays] = useState({
    monday: true, tuesday: true, wednesday: true,
    thursday: true, friday: true, saturday: false, sunday: false,
  });

  // ─── helpers ────────────────────────────────────────────────────────────────

  const updateDay = (day, field, value) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const toggleDay = (day, enabled) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: enabled
        ? {
            ...prev[day],
            enabled:   true,
            startTime: prev[day].startTime || "09:00",
            endTime:   prev[day].endTime   || "17:00",
          }
        : { ...DEFAULT_DAY },
    }));
  };

  const copyToAll = (sourceDay) => {
    const source = schedule[sourceDay];
    if (!source.enabled) {
      showError("Enable this day first before copying to all days");
      return;
    }
    setSchedule((prev) => {
      const updated = {};
      DAYS.forEach(({ key }) => { updated[key] = { ...source }; });
      return updated;
    });
    showSuccess("Schedule copied to all days");
  };

  const updateWeekTemplate = (field, value) => {
    setWeekTemplate((prev) => ({ ...prev, [field]: value }));
  };

  // build final weeklySchedule from per-week mode
  const buildScheduleFromWeekTemplate = () => {
    const result = {};
    DAYS.forEach(({ key }) => {
      const enabled = weekEnabledDays[key];
      result[key] = enabled
        ? { enabled: true, ...weekTemplate }
        : { ...DEFAULT_DAY };
    });
    return result;
  };

  // ─── validation (reused for both modes) ─────────────────────────────────────

  const validateSchedule = (finalSchedule) => {
    const enabledDays = DAYS.filter((d) => finalSchedule[d.key].enabled);

    if (enabledDays.length === 0) {
      showError("Please enable at least one working day");
      return false;
    }

    for (const { key, label } of enabledDays) {
      const day = finalSchedule[key];
      if (!day.startTime || !day.endTime) {
        showError(`Please set working hours for ${label}`);
        return false;
      }
      if (toMinutes(day.endTime) <= toMinutes(day.startTime)) {
        showError(`${label}: End time must be after start time`);
        return false;
      }
      if (day.breakStart && !day.breakEnd) {
        showError(`${label}: Please set break end time`);
        return false;
      }
      if (!day.breakStart && day.breakEnd) {
        showError(`${label}: Please set break start time`);
        return false;
      }
      if (day.breakStart && day.breakEnd) {
        if (toMinutes(day.breakStart) <= toMinutes(day.startTime)) {
          showError(`${label}: Break must start after work start time`);
          return false;
        }
        if (toMinutes(day.breakEnd) >= toMinutes(day.endTime)) {
          showError(`${label}: Break must end before work end time`);
          return false;
        }
      }
      if (calculateSlots(day, sessionDuration) === 0) {
        showError(`${label}: No slots available. Adjust hours or session duration.`);
        return false;
      }
    }
    return true;
  };

  // ─── submit ──────────────────────────────────────────────────────────────────

  const handleSubmit = async () => {
    const finalSchedule =
      scheduleMode === "per_week"
        ? buildScheduleFromWeekTemplate()
        : schedule;

    if (!validateSchedule(finalSchedule)) return;

    try {
      setLoading(true);

      const weeklySchedule = {};
      DAYS.forEach(({ key }) => {
        const day = finalSchedule[key];
        weeklySchedule[key] = {
          enabled:           day.enabled,
          startTime:         day.enabled ? day.startTime         : null,
          endTime:           day.enabled ? day.endTime           : null,
          breakStart:        day.enabled ? day.breakStart        : null,
          breakEnd:          day.enabled ? day.breakEnd          : null,
          breakAfterSession: day.enabled ? day.breakAfterSession : null,
        };
      });

      const response = await updateDoctorAvailabilityStep({
        sessionDuration,
        weeklySchedule,
      });

      const updatedProfile = response?.data;

      authActions.updateDoctorOnboarding({
        onboardingStatus: updatedProfile?.onboardingStatus,
        currentStep:      updatedProfile?.currentStep,
        availability:     updatedProfile?.availability,
      });

      showSuccess("Availability saved successfully");
      navigate(getDoctorOnboardingPath("review"));
    } catch (error) {
      showError(error?.response?.data?.message || "Failed to save availability");
    } finally {
      setLoading(false);
    }
  };

  const totalWeeklySlots = DAYS.reduce((sum, { key }) => {
    const day =
      scheduleMode === "per_week"
        ? weekEnabledDays[key]
          ? { enabled: true, ...weekTemplate }
          : { ...DEFAULT_DAY }
        : schedule[key];
    return sum + calculateSlots(day, sessionDuration);
  }, 0);

  // ─── shared day form (reused for per-day cards AND per-week template) ────────

  const DayForm = ({ dayData, onChange, showCopyButton = false, dayKey = null }) => {
    const slots = calculateSlots(dayData, sessionDuration);
    return (
      <>
        {/* working hours */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
          <div>
            <Text className="text-sm font-medium text-slate-600 block mb-1">
              Start Time
            </Text>
            <TimePicker
              value={fmt(dayData.startTime)}
              onChange={(val) => onChange("startTime", toStr(val))}
              format="hh:mm A"
              use12Hours
              minuteStep={15}
              size="large"
              className="w-full"
              placeholder="Select start time"
            />
          </div>
          <div>
            <Text className="text-sm font-medium text-slate-600 block mb-1">
              End Time
            </Text>
            <TimePicker
              value={fmt(dayData.endTime)}
              onChange={(val) => onChange("endTime", toStr(val))}
              format="hh:mm A"
              use12Hours
              minuteStep={15}
              size="large"
              className="w-full"
              placeholder="Select end time"
            />
          </div>
        </div>

        <Divider className="!my-3" />

        {/* lunch break */}
        <div className="mb-3">
          <Text className="text-sm font-medium text-slate-600 block mb-2">
            Lunch / Custom Break{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </Text>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Text className="text-xs text-slate-400 block mb-1">Break Start</Text>
              <TimePicker
                value={fmt(dayData.breakStart)}
                onChange={(val) => onChange("breakStart", toStr(val))}
                format="hh:mm A"
                use12Hours
                minuteStep={15}
                size="large"
                className="w-full"
                placeholder="e.g. 1:00 PM"
                allowClear
              />
            </div>
            <div>
              <Text className="text-xs text-slate-400 block mb-1">Break End</Text>
              <TimePicker
                value={fmt(dayData.breakEnd)}
                onChange={(val) => onChange("breakEnd", toStr(val))}
                format="hh:mm A"
                use12Hours
                minuteStep={15}
                size="large"
                className="w-full"
                placeholder="e.g. 2:00 PM"
                allowClear
              />
            </div>
          </div>
        </div>

        <Divider className="!my-3" />

        {/* break after each session — NEW */}
        <div className="mb-3">
          <Text className="text-sm font-medium text-slate-600 block mb-1">
            Break After Each Session{" "}
            <span className="text-slate-400 font-normal">(optional)</span>
          </Text>
          <Text className="text-xs text-slate-400 block mb-2">
            A short buffer added after every appointment automatically.
          </Text>
          <div className="flex items-center gap-3">
            <InputNumber
              min={0}
              max={60}
              value={dayData.breakAfterSession ?? 0}
              onChange={(val) => onChange("breakAfterSession", val || null)}
              size="large"
              className="!w-28"
              addonAfter="min"
            />
            {dayData.breakAfterSession > 0 && (
              <Tag color="orange">
                Effective slot = {sessionDuration + dayData.breakAfterSession} min
              </Tag>
            )}
          </div>
        </div>

        {/* slot summary */}
        {slots > 0 && (
          <div className="mt-3 p-2 bg-green-50 rounded-lg flex items-center gap-2">
            <CheckCircleOutlined className="text-green-500 text-sm" />
            <Text className="text-green-700 text-sm">
              {slots} appointment slots ·{" "}
              {dayData.startTime} – {dayData.endTime}
              {dayData.breakStart && dayData.breakEnd &&
                ` · Break ${dayData.breakStart}–${dayData.breakEnd}`}
              {dayData.breakAfterSession > 0 &&
                ` · ${dayData.breakAfterSession}min buffer after each`}
            </Text>
          </div>
        )}

        {showCopyButton && dayKey && (
          <Button
            size="small"
            type="text"
            className="!text-slate-400 !text-xs mt-2"
            onClick={() => copyToAll(dayKey)}
          >
            Copy to all days
          </Button>
        )}
      </>
    );
  };

  // ─── render ──────────────────────────────────────────────────────────────────

  return (
    <div className="dashboard-page">
      <div className="dashboard-page-header">
        <Title level={2} className="dashboard-page-title">
          Doctor Onboarding · Availability
        </Title>
        <Text className="dashboard-page-desc block">
          Step 4 of 5 · Set your weekly working schedule.
        </Text>
      </div>

      {/* session duration + mode selector */}
      <Card className="dashboard-card mb-4">
        <div className="flex flex-wrap gap-6 items-start justify-between">

          <div>
            <Text className="font-semibold text-base block mb-1">
              Session Duration
            </Text>
            <Text className="text-slate-400 text-sm block mb-2">
              How long is each patient appointment?
            </Text>
            <Select
              value={sessionDuration}
              onChange={setSessionDuration}
              options={SESSION_OPTIONS}
              size="large"
              className="!w-40"
            />
          </div>

          {/* NEW: schedule mode toggle */}
          <div>
            <Text className="font-semibold text-base block mb-1">
              Schedule Mode
            </Text>
            <Text className="text-slate-400 text-sm block mb-2">
              Same schedule every day, or set each day individually?
            </Text>
            <Radio.Group
              value={scheduleMode}
              onChange={(e) => setScheduleMode(e.target.value)}
              optionType="button"
              buttonStyle="solid"
              size="large"
            >
              <Radio.Button value="per_week">Same Every Week</Radio.Button>
              <Radio.Button value="per_day">Per Day</Radio.Button>
            </Radio.Group>
          </div>
        </div>

        {totalWeeklySlots > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-xl flex items-center gap-2">
            <CalendarOutlined className="text-blue-500" />
            <Text className="text-blue-700 text-sm">
              <strong>{totalWeeklySlots}</strong> total weekly slots based on
              current schedule
            </Text>
          </div>
        )}
      </Card>

      {/* ── PER WEEK MODE ─────────────────────────────────────────────────── */}
      {scheduleMode === "per_week" && (
        <Card className="dashboard-card mb-4">
          <Text className="font-semibold text-base block mb-1">
            Weekly Schedule
          </Text>
          <Text className="text-slate-400 text-sm block mb-4">
            Set one schedule — choose which days to apply it to.
          </Text>

          {/* day toggles */}
          <div className="flex flex-wrap gap-3 mb-4">
            {DAYS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() =>
                  setWeekEnabledDays((prev) => ({
                    ...prev,
                    [key]: !prev[key],
                  }))
                }
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  weekEnabledDays[key]
                    ? "bg-blue-500 text-white border-blue-500"
                    : "bg-white text-slate-500 border-slate-200 hover:border-blue-300"
                }`}
              >
                {label.slice(0, 3)}
              </button>
            ))}
          </div>

          <Divider className="!my-3" />

          {/* single template form */}
          <DayForm
            dayData={weekTemplate}
            onChange={updateWeekTemplate}
          />
        </Card>
      )}

      {/* ── PER DAY MODE ──────────────────────────────────────────────────── */}
      {scheduleMode === "per_day" && (
        <div className="space-y-3">
          {DAYS.map(({ key, label }) => {
            const day   = schedule[key];
            const slots = calculateSlots(day, sessionDuration);

            return (
              <Card
                key={key}
                className={`dashboard-card transition-all duration-200 ${
                  day.enabled ? "border-blue-200 shadow-sm" : "opacity-70"
                }`}
              >
                {/* day header */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={day.enabled}
                      onChange={(val) => toggleDay(key, val)}
                    />
                    <Text
                      className={`font-semibold text-base ${
                        day.enabled ? "text-slate-800" : "text-slate-400"
                      }`}
                    >
                      {label}
                    </Text>
                    {day.enabled && slots > 0 && (
                      <Tag color="blue" icon={<ClockCircleOutlined />}>
                        {slots} slots
                      </Tag>
                    )}
                  </div>
                </div>

                {day.enabled && (
                  <DayForm
                    dayData={day}
                    onChange={(field, value) => updateDay(key, field, value)}
                    showCopyButton
                    dayKey={key}
                  />
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* actions */}
      <div className="flex gap-3 mt-6">
        <Button
          size="large"
          className="!rounded-lg"
          onClick={() => navigate(getDoctorOnboardingPath("certifications"))}
          disabled={loading}
        >
          Back
        </Button>
        <Button
          type="primary"
          size="large"
          className="!rounded-lg"
          loading={loading}
          onClick={handleSubmit}
        >
          Save and Continue
        </Button>
      </div>
    </div>
  );
}