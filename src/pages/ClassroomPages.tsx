import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import {
  downloadFile,
  formatBytes,
  formatWhen,
  statusFor,
  studentStatusMeta,
  teacherStatusMeta,
  useClassroom,
  type Assignment,
} from "../classroom";
import { ClassChips, FileBadge, FileDrop, FileRow, SecondaryButton } from "../components/FileParts";
import { CodeBadge, EmptyState, FilterBar, PageHead, Panel, PanelHeader, Pill, PrimaryButton } from "../components/ui";

const inputClass =
  "h-11 w-full rounded-xl border border-vp-line bg-white px-3 text-sm text-vp-ink placeholder:text-vp-muted";

function toLocalInput(ms: number) {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} className="mb-4 text-sm font-semibold text-vp-green hover:text-vp-green-dark">
      ← {label}
    </button>
  );
}

function AssignmentRow({
  a,
  right,
  onOpen,
}: {
  a: Assignment;
  right?: ReactNode;
  onOpen: () => void;
}) {
  const { classroomById } = useClassroom();
  const c = classroomById(a.classId);
  return (
    <Panel className="flex flex-wrap items-center gap-3">
      <CodeBadge code={c?.code ?? "?"} tone={c?.tone} />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          className="block max-w-full truncate text-left font-semibold text-vp-ink hover:text-vp-green"
        >
          {a.title}
        </button>
        <p className="text-sm text-vp-muted">
          {c?.title ?? a.classId} · Due {formatWhen(a.dueAt)}
        </p>
      </div>
      {right}
      <SecondaryButton onClick={onOpen}>Open</SecondaryButton>
    </Panel>
  );
}

function AttachmentList({ files, title }: { files: Assignment["attachments"]; title: string }) {
  if (files.length === 0) return null;
  return (
    <div className="mt-5">
      <p className="mb-2 text-sm font-semibold text-vp-ink">{title}</p>
      <div className="space-y-2">
        {files.map((f) => (
          <div key={f.id} className="flex items-center gap-3 rounded-xl border border-vp-line bg-[#f7fbf7] px-3 py-2">
            <FileBadge name={f.name} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-vp-ink">{f.name}</p>
              <p className="text-xs text-vp-muted">{formatBytes(f.size)}</p>
            </div>
            <SecondaryButton onClick={() => downloadFile(f)}>Download</SecondaryButton>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Student                                                             */
/* ------------------------------------------------------------------ */

function UploaderRoleBadge({ role }: { role?: string }) {
  return role === "student" ? (
    <Pill tone="blue">Student</Pill>
  ) : (
    <Pill tone="green">Faculty</Pill>
  );
}

export function StudentFiles() {
  const { user, files, classrooms, classroomById, addClassFiles, removeClassFile } = useClassroom();
  const [classId, setClassId] = useState("all");
  const [uploadClassId, setUploadClassId] = useState(classrooms[0]?.id ?? "OS 204");
  const [query, setQuery] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedMsg, setUploadedMsg] = useState("");

  useEffect(() => {
    if (classId !== "all") {
      setUploadClassId(classId);
    } else if (classrooms.length > 0 && !classrooms.some((c) => c.id === uploadClassId)) {
      setUploadClassId(classrooms[0].id);
    }
  }, [classId, classrooms, uploadClassId]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return files
      .filter((f) => (classId === "all" || f.classId === classId) && f.name.toLowerCase().includes(q))
      .sort((a, b) => b.addedAt - a.addedAt);
  }, [files, classId, query]);

  const targetClass = classId === "all" ? uploadClassId : classId;
  const targetKlass = classroomById(targetClass);

  const onUpload = async (fs: File[]) => {
    setUploading(true);
    setError("");
    setUploadedMsg("");
    try {
      await addClassFiles(targetClass, fs);
      setUploadedMsg(
        `Uploaded ${fs.length} file${fs.length > 1 ? "s" : ""} to ${targetKlass?.title ?? targetClass}. Your teacher can see ${fs.length > 1 ? "them" : "it"} now.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <PageHead
        title="Class files"
        subtitle="Download shared materials or upload files for your teachers and classmates in real time."
      />
      <ClassChips value={classId} onChange={setClassId} includeAll />

      <div className="mb-4">
        <Panel>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-vp-muted">
                {targetKlass?.id ?? targetClass}
              </p>
              <h2 className="font-serif text-xl text-vp-ink">Share a file with your class</h2>
            </div>
            {classId === "all" && classrooms.length > 0 ? (
              <label className="flex items-center gap-2 text-sm text-vp-muted">
                Class
                <select
                  value={uploadClassId}
                  onChange={(e) => setUploadClassId(e.target.value)}
                  className="h-9 rounded-xl border border-vp-line bg-white px-3 text-sm text-vp-ink"
                >
                  {classrooms.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
          </div>
          <FileDrop
            onFiles={(fs) => void onUpload(fs)}
            title={`Upload to ${targetKlass?.title ?? targetClass}`}
          />
          {uploading ? <p className="mt-2 text-sm text-vp-muted">Uploading to MongoDB…</p> : null}
          {uploadedMsg ? <p className="mt-2 text-sm text-emerald-700">{uploadedMsg}</p> : null}
          {error ? (
            <p role="alert" className="mt-2 text-sm text-rose-700">
              {error}
            </p>
          ) : null}
        </Panel>
      </div>

      <FilterBar query={query} setQuery={setQuery} placeholder="Search files…" />
      {list.length === 0 ? (
        <EmptyState title="No files yet" body="Upload a file above or wait for your teacher to share material." />
      ) : (
        <div className="space-y-3">
          {list.map((f) => {
            const isOwnUpload = Boolean(user?.userId && f.uploadedByUserId === user.userId);
            return (
              <FileRow
                key={f.id}
                file={f}
                meta={`${classroomById(f.classId)?.title ?? f.classId} · ${formatBytes(f.size)} · ${f.by} · ${formatWhen(f.addedAt)}`}
                actions={
                  <>
                    <UploaderRoleBadge role={f.byRole} />
                    {isOwnUpload ? (
                      <SecondaryButton
                        danger
                        onClick={() => {
                          if (window.confirm(`Remove your uploaded file "${f.name}"?`)) {
                            void removeClassFile(f.id);
                          }
                        }}
                      >
                        Delete
                      </SecondaryButton>
                    ) : null}
                  </>
                }
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

export function StudentAssignments() {
  const { assignments, submissions, currentStudentName } = useClassroom();
  const [openId, setOpenId] = useState<string | null>(null);
  const open = assignments.find((a) => a.id === openId);

  const rows = useMemo(() => {
    const withStatus = assignments.map((a) => {
      const sub = submissions.find((s) => s.assignmentId === a.id && s.student === currentStudentName);
      return { a, status: statusFor(a, sub) };
    });
    const done = (s: string) => s === "handed" || s === "late";
    return withStatus.sort((x, y) => Number(done(x.status)) - Number(done(y.status)) || x.a.dueAt - y.a.dueAt);
  }, [assignments, submissions, currentStudentName]);

  if (open) return <StudentAssignmentDetail key={open.id} assignment={open} onBack={() => setOpenId(null)} />;

  return (
    <div>
      <PageHead title="Assignments" subtitle="Open an assignment to read the instructions and hand in your work." />
      {rows.length === 0 ? (
        <EmptyState title="Nothing assigned" body="Assignments from your teachers will appear here." />
      ) : (
        <div className="space-y-3">
          {rows.map(({ a, status }) => (
            <AssignmentRow
              key={a.id}
              a={a}
              onOpen={() => setOpenId(a.id)}
              right={<Pill tone={studentStatusMeta[status].tone}>{studentStatusMeta[status].label}</Pill>}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function StudentAssignmentDetail({ assignment: a, onBack }: { assignment: Assignment; onBack: () => void }) {
  const { submissions, handIn, undoHandIn, classroomById, currentStudentName } = useClassroom();
  const [draft, setDraft] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sub = submissions.find((s) => s.assignmentId === a.id && s.student === currentStudentName);
  const status = statusFor(a, sub);
  const meta = studentStatusMeta[status];
  const c = classroomById(a.classId);

  const onHandIn = async () => {
    setBusy(true);
    setError("");
    try {
      await handIn(a.id, currentStudentName, draft);
      setDraft([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  };

  const onUndo = async () => {
    setBusy(true);
    setError("");
    try {
      await undoHandIn(a.id, currentStudentName);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not undo submission.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <BackButton onClick={onBack} label="All assignments" />
      <Panel>
        <div className="flex flex-wrap items-start gap-3">
          <CodeBadge code={c?.code ?? "?"} tone={c?.tone} />
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-2xl text-vp-ink">{a.title}</h1>
            <p className="text-sm text-vp-muted">
              {c?.title ?? a.classId} · {a.by} · Due {formatWhen(a.dueAt)}
            </p>
          </div>
          <Pill tone={meta.tone}>{meta.label}</Pill>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-vp-ink">{a.instructions || "No instructions were added."}</p>
        <AttachmentList files={a.attachments} title="Files from your teacher" />
      </Panel>

      <div className="mt-4">
        <Panel>
          <PanelHeader kicker="Your work" title={sub ? "Handed in" : "Add your files"} />
          {error ? <p role="alert" className="mb-3 text-sm text-rose-700">{error}</p> : null}
          {sub ? (
            <>
              <p className="mb-3 text-sm text-vp-muted">
                Handed in on {formatWhen(sub.submittedAt)}
                {status === "late" ? " (after the due date)" : ""}.
              </p>
              <AttachmentList files={sub.files} title="Files you handed in" />
              <div className="mt-5">
                <SecondaryButton onClick={() => void onUndo()}>
                  {busy ? "Updating…" : "Undo hand in"}
                </SecondaryButton>
                <p className="mt-2 text-xs text-vp-muted">Undo to change your files, then hand in again.</p>
              </div>
            </>
          ) : (
            <>
              <FileDrop onFiles={(fs) => setDraft((d) => [...d, ...fs])} title="Drag your files here or click to add" />
              {draft.length > 0 ? (
                <ul className="mt-3 space-y-2">
                  {draft.map((f, i) => (
                    <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-xl border border-vp-line bg-[#f7fbf7] px-3 py-2">
                      <FileBadge name={f.name} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-vp-ink">{f.name}</p>
                        <p className="text-xs text-vp-muted">{formatBytes(f.size)}</p>
                      </div>
                      <SecondaryButton danger onClick={() => setDraft((d) => d.filter((_, j) => j !== i))}>
                        Remove
                      </SecondaryButton>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <PrimaryButton disabled={draft.length === 0 || busy} onClick={() => void onHandIn()}>
                  {busy ? "Uploading…" : "Hand in"}
                </PrimaryButton>
                {status === "overdue" ? (
                  <span className="text-sm text-vp-muted">This is past the due date. Your work will be marked late.</span>
                ) : null}
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Teacher                                                             */
/* ------------------------------------------------------------------ */

export function TeacherFiles() {
  const { files, classrooms, classroomById, addClassFiles, removeClassFile } = useClassroom();
  const [classId, setClassId] = useState(classrooms[0]?.id ?? "OS 204");
  const [sourceFilter, setSourceFilter] = useState<"all" | "student" | "faculty">("all");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (classrooms.length > 0 && !classrooms.some((c) => c.id === classId)) {
      setClassId(classrooms[0].id);
    }
  }, [classrooms, classId]);

  const classFiles = useMemo(
    () => files.filter((f) => f.classId === classId).sort((a, b) => b.addedAt - a.addedAt),
    [files, classId],
  );
  const studentCount = useMemo(
    () => classFiles.filter((f) => f.byRole === "student").length,
    [classFiles],
  );
  const facultyCount = classFiles.length - studentCount;

  const list = useMemo(() => {
    if (sourceFilter === "student") return classFiles.filter((f) => f.byRole === "student");
    if (sourceFilter === "faculty") return classFiles.filter((f) => f.byRole !== "student");
    return classFiles;
  }, [classFiles, sourceFilter]);

  const klass = classroomById(classId);

  const onUpload = async (fs: File[]) => {
    setUploading(true);
    setError("");
    try {
      await addClassFiles(classId, fs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <PageHead
        title="Class files"
        subtitle="Upload materials and view files shared by students in real time."
      />
      <ClassChips value={classId} onChange={setClassId} />
      <Panel>
        <PanelHeader kicker={klass?.id ?? classId} title={`Upload to ${klass?.title ?? "class"}`} />
        <FileDrop onFiles={(fs) => void onUpload(fs)} />
        {uploading ? <p className="mt-2 text-sm text-vp-muted">Uploading to MongoDB…</p> : null}
        {error ? <p role="alert" className="mt-2 text-sm text-rose-700">{error}</p> : null}
      </Panel>

      <div className="mt-4 flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All uploads (${classFiles.length})` },
            { id: "student", label: `Students (${studentCount})` },
            { id: "faculty", label: `Faculty (${facultyCount})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={sourceFilter === tab.id}
            onClick={() => setSourceFilter(tab.id)}
            className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
              sourceFilter === tab.id
                ? "border-vp-green bg-vp-green text-white"
                : "border-vp-line bg-white text-vp-ink hover:border-vp-green"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-3 space-y-3">
        {list.length === 0 ? (
          <EmptyState
            title={sourceFilter === "student" ? "No student uploads yet" : "No files in this class"}
            body={
              sourceFilter === "student"
                ? "When a student uploads a file to this class, it will appear here automatically."
                : "Files you or your students upload will be listed here."
            }
          />
        ) : (
          list.map((f) => (
            <FileRow
              key={f.id}
              file={f}
              meta={`${formatBytes(f.size)} · ${f.by} · ${formatWhen(f.addedAt)}`}
              actions={
                <>
                  <UploaderRoleBadge role={f.byRole} />
                  <SecondaryButton
                    danger
                    onClick={() => {
                      if (window.confirm(`Remove "${f.name}" for all students?`)) {
                        void removeClassFile(f.id);
                      }
                    }}
                  >
                    Delete
                  </SecondaryButton>
                </>
              }
            />
          ))
        )}
      </div>
    </div>
  );
}

export function TeacherAssignmentsPage() {
  const { assignments, submissions } = useClassroom();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const open = assignments.find((a) => a.id === openId);

  if (open) return <TeacherAssignmentDetail key={open.id} assignment={open} onBack={() => setOpenId(null)} />;

  const sorted = [...assignments].sort((a, b) => a.dueAt - b.dueAt);
  return (
    <div>
      <PageHead
        title="Assignments"
        subtitle="Ask students to hand in files and see who has submitted in real time."
        cta={
          <PrimaryButton onClick={() => setCreating((v) => !v)}>{creating ? "Close form" : "New assignment"}</PrimaryButton>
        }
      />
      {creating ? <NewAssignmentForm onDone={() => setCreating(false)} /> : null}
      {sorted.length === 0 ? (
        <EmptyState title="No assignments yet" body="Create one and students will see it in their portal." />
      ) : (
        <div className="space-y-3">
          {sorted.map((a) => {
            const handed = submissions.filter((s) => s.assignmentId === a.id).length;
            return (
              <AssignmentRow
                key={a.id}
                a={a}
                onOpen={() => setOpenId(a.id)}
                right={<span className="text-sm text-vp-muted">{handed} handed in</span>}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function NewAssignmentForm({ onDone }: { onDone: () => void }) {
  const { classrooms, createAssignment } = useClassroom();
  const ids = { cls: useId(), title: useId(), due: useId(), text: useId() };
  const [classId, setClassId] = useState(classrooms[0]?.id ?? "OS 204");
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [due, setDue] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(17, 0, 0, 0);
    return toLocalInput(d.getTime());
  });
  const [attachments, setAttachments] = useState<File[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const dueAt = new Date(due).getTime();
    if (!title.trim()) return setError("Give the assignment a title.");
    if (Number.isNaN(dueAt)) return setError("Choose a valid due date and time.");
    setBusy(true);
    setError("");
    try {
      await createAssignment({
        classId,
        title: title.trim(),
        instructions: instructions.trim(),
        dueAt,
        attachments,
      });
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create assignment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mb-4">
      <Panel>
        <PanelHeader kicker="New" title="Create an assignment" />
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label htmlFor={ids.cls} className="mb-1.5 block text-sm font-medium text-vp-ink">Class</label>
              <select id={ids.cls} value={classId} onChange={(e) => setClassId(e.target.value)} className={inputClass}>
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor={ids.due} className="mb-1.5 block text-sm font-medium text-vp-ink">Due</label>
              <input id={ids.due} type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label htmlFor={ids.title} className="mb-1.5 block text-sm font-medium text-vp-ink">Title</label>
            <input
              id={ids.title}
              value={title}
              onChange={(e) => { setTitle(e.target.value); setError(""); }}
              placeholder="e.g. Lab 4 report"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor={ids.text} className="mb-1.5 block text-sm font-medium text-vp-ink">Instructions (optional)</label>
            <textarea
              id={ids.text}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={4}
              placeholder="What should students hand in?"
              className={`${inputClass} h-auto min-h-24 py-2`}
            />
          </div>
          <div>
            <p className="mb-1.5 text-sm font-medium text-vp-ink">Reference files (optional)</p>
            <FileDrop onFiles={(fs) => setAttachments((d) => [...d, ...fs])} title="Attach files for students" />
            {attachments.length > 0 ? (
              <ul className="mt-2 space-y-1 text-sm text-vp-muted">
                {attachments.map((f, i) => (
                  <li key={`${f.name}-${i}`} className="flex items-center justify-between gap-3">
                    <span className="truncate">{f.name} · {formatBytes(f.size)}</span>
                    <button type="button" className="text-rose-700" onClick={() => setAttachments((d) => d.filter((_, j) => j !== i))}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {error ? <p role="alert" className="text-sm text-rose-700">{error}</p> : null}
          <PrimaryButton type="submit" disabled={busy}>
            {busy ? "Saving…" : "Create assignment"}
          </PrimaryButton>
        </form>
      </Panel>
    </div>
  );
}

function TeacherAssignmentDetail({ assignment: a, onBack }: { assignment: Assignment; onBack: () => void }) {
  const { submissions, removeAssignment, classroomById, roster } = useClassroom();
  const c = classroomById(a.classId);
  const handedCount = roster.filter((st) => submissions.some((s) => s.assignmentId === a.id && s.student === st.name)).length;

  return (
    <div>
      <BackButton onClick={onBack} label="All assignments" />
      <Panel>
        <div className="flex flex-wrap items-start gap-3">
          <CodeBadge code={c?.code ?? "?"} tone={c?.tone} />
          <div className="min-w-0 flex-1">
            <h1 className="font-serif text-2xl text-vp-ink">{a.title}</h1>
            <p className="text-sm text-vp-muted">
              {c?.title ?? a.classId} · Due {formatWhen(a.dueAt)}
            </p>
          </div>
          <SecondaryButton
            danger
            onClick={() => {
              if (window.confirm(`Delete "${a.title}" and all hand-ins?`)) {
                void removeAssignment(a.id).then(onBack);
              }
            }}
          >
            Delete
          </SecondaryButton>
        </div>
        <p className="mt-4 whitespace-pre-wrap text-vp-ink">{a.instructions || "No instructions were added."}</p>
        <AttachmentList files={a.attachments} title="Reference files" />
      </Panel>

      <div className="mt-4">
        <Panel>
          <PanelHeader kicker="Student work" title={`${handedCount} of ${roster.length} handed in`} />
          {roster.map((st) => {
            const sub = submissions.find((s) => s.assignmentId === a.id && s.student === st.name);
            const meta = teacherStatusMeta[statusFor(a, sub)];
            return (
              <div key={st.id} className="flex flex-wrap items-center gap-3 border-t border-vp-line py-3 first:border-t-0 first:pt-0">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#dcefe0] text-xs font-semibold text-vp-green-dark">
                  {st.name.split(" ").map((p) => p[0]).join("").slice(0, 2)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-vp-ink">{st.name}</p>
                  <p className="text-xs text-vp-muted">
                    {st.id}
                    {sub ? ` · ${formatWhen(sub.submittedAt)}` : ""}
                  </p>
                </div>
                <Pill tone={meta.tone}>{meta.label}</Pill>
                {sub?.files.map((f) => (
                  <SecondaryButton key={f.id} onClick={() => downloadFile(f)} className="max-w-56">
                    <span className="truncate">↓ {f.name}</span>
                  </SecondaryButton>
                ))}
              </div>
            );
          })}
        </Panel>
      </div>
    </div>
  );
}
