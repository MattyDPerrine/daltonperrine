/**
 * src/lib/supabase-admin.ts
 *
 * Admin Supabase client — uses the service role key, which BYPASSES Row Level
 * Security entirely.
 *
 * ⚠️  NEVER import this file in any client-side code or expose the service role
 *     key to the browser. Only use in Astro SSR page frontmatter (server-side).
 *
 * Use this client for:
 *  - Admin dashboard reads/writes (students, assignments, etc.)
 *  - Operations that need to bypass RLS (e.g., looking up a student by
 *    access_token without the student being authenticated)
 */
import { createClient } from '@supabase/supabase-js';

const supabaseUrl      = import.meta.env.SUPABASE_URL;
const serviceRoleKey   = import.meta.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    '[supabase-admin.ts] Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY. ' +
    'Check your .env file.'
  );
}

export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    // Disable automatic token refresh and session persistence — this is a
    // server-side client; there is no "session" to maintain.
    autoRefreshToken: false,
    persistSession:   false,
  },
});

// ─── Admin helpers ────────────────────────────────────────────────────────────

/**
 * Look up a student by their private access token.
 * Returns null if not found or inactive.
 */
export async function getStudentByToken(token: string) {
  const { data, error } = await supabaseAdmin
    .from('students')
    .select('*')
    .eq('access_token', token)
    .eq('is_active', true)
    .single();

  if (error || !data) return null;
  if (data.is_lead === true) return null; // diagnosis leads have no portal access
  return data;
}

/**
 * Get all assignments for a specific student (by student id), newest first.
 */
export async function getStudentAssignments(studentId: string) {
  const { data, error } = await supabaseAdmin
    .from('student_assignments')
    .select(`
      *,
      assignment:assignments (
        id,
        title,
        lesson_date,
        created_at,
        assignment_items (*)
      )
    `)
    .eq('student_id', studentId)
    .order('assigned_at', { ascending: false });

  if (error) return [];
  return data ?? [];
}

/**
 * Get all students (not diagnosis leads), ordered by name.
 */
export async function getAllStudents() {
  const { data, error } = await supabaseAdmin
    .from('students')
    .select('*')
    .order('name');

  if (error) return [];
  return (data ?? []).filter((s: any) => s.is_lead !== true);
}

export const LEAD_STATUSES = [
  { value: 'booked',         label: 'Booked',          badge: 'bg-sky-50 text-sky-700 border-sky-200' },
  { value: 'diagnosed',      label: 'Diagnosed',       badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
  { value: 'followed_up',    label: 'Followed up',     badge: 'bg-amber-50 text-amber-700 border-amber-200' },
  { value: 'became_student', label: 'Became student',  badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: 'passed',         label: "Didn't become a student",          badge: 'bg-gray-100 text-gray-500 border-gray-200' },
] as const;

/**
 * Diagnosis note counts grouped by student_id. Returns {} if the table is missing.
 */
export async function getDiagnosisNoteCountByStudent(): Promise<Record<string, number>> {
  const { data, error } = await supabaseAdmin.from('diagnosis_notes').select('student_id');
  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const row of data) counts[row.student_id] = (counts[row.student_id] ?? 0) + 1;
  return counts;
}

/**
 * Get all assignments, newest first.
 */
export async function getAllAssignments() {
  const { data, error } = await supabaseAdmin
    .from('assignments')
    .select('*, assignment_items(*)')
    .order('created_at', { ascending: false });

  if (error) return [];
  return data ?? [];
}

/**
 * Get all recordings for a specific student, newest lesson first.
 */
export async function getRecordingsForStudent(studentId: string) {
  const { data, error } = await supabaseAdmin
    .from('lesson_recordings')
    .select('*')
    .eq('student_id', studentId)
    .order('lesson_date', { ascending: false });

  if (error) return [];
  return data ?? [];
}

/**
 * Get all recordings across all students, with student name, newest first.
 */
export async function getAllRecordings() {
  const { data, error } = await supabaseAdmin
    .from('lesson_recordings')
    .select('*, student:students(id, name)')
    .order('lesson_date', { ascending: false });

  if (error) return [];
  return data ?? [];
}

/**
 * Get recordings grouped by student_id as a count map.
 * Returns { [student_id]: count }
 */
export async function getRecordingCountByStudent(): Promise<Record<string, number>> {
  const { data, error } = await supabaseAdmin
    .from('lesson_recordings')
    .select('student_id');

  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.student_id] = (counts[row.student_id] ?? 0) + 1;
  }
  return counts;
}

/**
 * Get all lesson notes for a specific student, newest lesson first.
 */
export async function getLessonNotesForStudent(studentId: string) {
  const { data, error } = await supabaseAdmin
    .from('lesson_notes')
    .select('*')
    .eq('student_id', studentId)
    .order('lesson_date', { ascending: false });

  if (error) return [];
  return data ?? [];
}

/**
 * Get lesson note counts grouped by student_id.
 * Returns { [student_id]: count }
 */
export async function getLessonNoteCountByStudent(): Promise<Record<string, number>> {
  const { data, error } = await supabaseAdmin
    .from('lesson_notes')
    .select('student_id');

  if (error || !data) return {};
  const counts: Record<string, number> = {};
  for (const row of data) {
    counts[row.student_id] = (counts[row.student_id] ?? 0) + 1;
  }
  return counts;
}

/**
 * Generate a cryptographically random 24-character access token.
 * Used when creating a new student.
 */
export function generateAccessToken(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let token = '';
  // Use crypto.getRandomValues in a Node-compatible way
  const array = new Uint8Array(24);
  globalThis.crypto.getRandomValues(array);
  for (const byte of array) {
    token += chars[byte % chars.length];
  }
  return token;
}

// ── Dates in your time zone ──────────────────────────────────────────────────
// The server runs on UTC, so new Date().toISOString() rolls over to "tomorrow"
// in the evening (after 7 PM Eastern in winter). Use these instead.
export const COACH_TIME_ZONE = 'America/New_York';

/** Today's date as YYYY-MM-DD in the coach's time zone. */
export function todayLocal(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: COACH_TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

// ── Admin To-Do ──────────────────────────────────────────────────────────────

/** How far back to look for lessons that are missing homework. */
export const TODO_LOOKBACK_DAYS = 30;

export interface MissingHomeworkItem {
  student: any;
  lessonDate: string;        // YYYY-MM-DD
  sources: string[];         // where the lesson came from: 'notes' | 'recording'
  olderMissing: number;      // other earlier lessons for this student also without homework
}
export interface LessonsLowItem {
  student: any;
  remaining: number;         // 0 or 1
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => {
  const d = new Date(iso + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return isoDay(d);
};

/**
 * Build the To-Do list.
 *  - Missing homework: one row per student, showing their most recent lesson
 *    (from lesson notes or recordings, last 30 days) without homework.
 *    A lesson counts as having homework if the student has homework dated from
 *    that lesson up to (not including) their next lesson. Homework dates are
 *    the assignment's lesson date AND the day it was assigned, so saving new
 *    homework for a student always clears them from the list. Marking their
 *    newest lesson "Not needed" clears them too, and older lessons before any
 *    handled lesson are ignored.
 *  - Lessons remaining: active students at 0 (urgent) or 1 (heads-up).
 * Only active students who aren't diagnosis leads or paused are included.
 */
export async function getTodoItems(): Promise<{
  missingHomework: MissingHomeworkItem[];
  lessonsLow: LessonsLowItem[];
  dismissalsReady: boolean;
}> {
  const today = todayLocal();
  const since = addDays(today, -TODO_LOOKBACK_DAYS);

  const [studentsRes, notesRes, recsRes, hwRes, dismissRes] = await Promise.all([
    supabaseAdmin.from('students').select('*').eq('is_active', true).order('name'),
    supabaseAdmin.from('lesson_notes').select('student_id, lesson_date').gte('lesson_date', since).lte('lesson_date', today),
    supabaseAdmin.from('lesson_recordings').select('student_id, lesson_date').gte('lesson_date', since).lte('lesson_date', today),
    supabaseAdmin.from('student_assignments').select('student_id, assigned_at, assignment:assignments(lesson_date)'),
    supabaseAdmin.from('todo_dismissals').select('student_id, kind, ref_date').eq('kind', 'homework'),
  ]);

  // Leave out diagnosis leads and paused students
  const students = (studentsRes.data ?? []).filter((s: any) => s.is_lead !== true && s.is_paused !== true);
  const byId = new Map(students.map((s: any) => [s.id, s]));

  // Lessons per student: date -> sources
  const lessons = new Map<string, Map<string, Set<string>>>();
  const addLesson = (sid: string, date: string, source: string) => {
    if (!byId.has(sid) || !date) return;
    const m = lessons.get(sid) ?? new Map<string, Set<string>>();
    const set = m.get(date) ?? new Set<string>();
    set.add(source);
    m.set(date, set);
    lessons.set(sid, m);
  };
  for (const n of notesRes.data ?? []) addLesson(n.student_id, String(n.lesson_date).slice(0, 10), 'notes');
  for (const r of recsRes.data ?? []) addLesson(r.student_id, String(r.lesson_date).slice(0, 10), 'recording');

  // Homework dates per student: the assignment's lesson date and the day it was assigned
  const hwDates = new Map<string, string[]>();
  for (const row of (hwRes.data ?? []) as any[]) {
    const list = hwDates.get(row.student_id) ?? [];
    if (row.assignment?.lesson_date) list.push(String(row.assignment.lesson_date).slice(0, 10));
    if (row.assigned_at) list.push(String(row.assigned_at).slice(0, 10));
    hwDates.set(row.student_id, list);
  }

  const dismissed = new Set((dismissRes.data ?? []).map((d: any) => `${d.student_id}|${String(d.ref_date).slice(0, 10)}`));

  const missingHomework: MissingHomeworkItem[] = [];
  for (const [sid, dates] of lessons) {
    const hw = hwDates.get(sid) ?? [];
    const lessonList = [...dates.keys()].sort();            // oldest → newest
    const covered = (i: number) => {
      const from = lessonList[i];
      const until = lessonList[i + 1];                       // next lesson, if any
      return hw.some((d) => d >= from && (!until || d < until));
    };
    // A lesson is "handled" if it has homework or was marked Not needed.
    // Once a lesson is handled, everything before it is ignored too: you
    // don't go back and send homework for older lessons.
    const handled = (i: number) => covered(i) || dismissed.has(`${sid}|${lessonList[i]}`);
    let lastHandled = -1;
    lessonList.forEach((_, i) => { if (handled(i)) lastHandled = i; });
    // Newest lesson handled (homework or Not needed) clears the student entirely
    if (lastHandled === lessonList.length - 1) continue;
    const missing = lessonList.slice(lastHandled + 1).reverse();   // newest first
    if (missing.length === 0) continue;
    const latest = missing[0];
    missingHomework.push({
      student: byId.get(sid),
      lessonDate: latest,
      sources: [...dates.get(latest)!].sort(),
      olderMissing: missing.length - 1,
    });
  }
  missingHomework.sort((a, b) => b.lessonDate.localeCompare(a.lessonDate) || a.student.name.localeCompare(b.student.name));

  const lessonsLow: LessonsLowItem[] = students
    .filter((s: any) => s.lessons_remaining === 0 || s.lessons_remaining === 1)
    .map((s: any) => ({ student: s, remaining: s.lessons_remaining }))
    .sort((a, b) => a.remaining - b.remaining || a.student.name.localeCompare(b.student.name));

  return { missingHomework, lessonsLow, dismissalsReady: !dismissRes.error };
}
