import { useId, useRef, useState, type ReactNode } from "react";
import { downloadFile, MAX_FILE_BYTES, useClassroom, type StoredFile } from "../classroom";
import { CodeBadge, Panel } from "./ui";

const extTone: Record<string, string> = {
  pdf: "orange", doc: "blue", docx: "blue", ppt: "peach", pptx: "peach",
  xls: "green", xlsx: "green", csv: "green", txt: "sky",
  png: "violet", jpg: "violet", jpeg: "violet", gif: "violet", zip: "violet",
};

export function FileBadge({ name }: { name: string }) {
  const ext = name.includes(".") ? (name.split(".").pop() ?? "file").toLowerCase() : "file";
  return <CodeBadge code={ext.slice(0, 4).toUpperCase()} tone={extTone[ext] ?? "mint"} />;
}

export function SecondaryButton({
  children,
  onClick,
  danger = false,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  danger?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-vp-line bg-white px-3 text-sm font-semibold ${
        danger ? "text-rose-700 hover:border-rose-700" : "text-vp-green hover:border-vp-green"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function FileRow({ file, meta, actions }: { file: StoredFile; meta: string; actions?: ReactNode }) {
  return (
    <Panel className="flex flex-wrap items-center gap-3">
      <FileBadge name={file.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-vp-ink" title={file.name}>
          {file.name}
        </p>
        <p className="text-sm text-vp-muted">{meta}</p>
      </div>
      <div className="flex items-center gap-2">
        <SecondaryButton onClick={() => downloadFile(file)}>Download</SecondaryButton>
        {actions}
      </div>
    </Panel>
  );
}

export function ClassChips({
  value,
  onChange,
  includeAll = false,
}: {
  value: string;
  onChange: (id: string) => void;
  includeAll?: boolean;
}) {
  const { classrooms } = useClassroom();
  const items = [
    ...(includeAll ? [{ id: "all", label: "All classes" }] : []),
    ...classrooms.map((c) => ({ id: c.id, label: c.title })),
  ];
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          aria-pressed={value === it.id}
          onClick={() => onChange(it.id)}
          className={`rounded-full border px-3.5 py-1.5 text-sm font-medium ${
            value === it.id
              ? "border-vp-green bg-vp-green text-white"
              : "border-vp-line bg-white text-vp-ink hover:border-vp-green"
          }`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function FileDrop({
  onFiles,
  title = "Drag files here or click to browse",
  hint = "Any file type, up to 10 MB each",
  multiple = true,
}: {
  onFiles: (files: File[]) => void;
  title?: string;
  hint?: string;
  multiple?: boolean;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");

  const accept = (list: FileList | null) => {
    const picked = list ? Array.from(list) : [];
    if (inputRef.current) inputRef.current.value = "";
    if (picked.length === 0) return;
    const ok = picked.filter((f) => f.size <= MAX_FILE_BYTES);
    const tooBig = picked.filter((f) => f.size > MAX_FILE_BYTES).map((f) => f.name);
    setProblem(
      tooBig.length ? `${tooBig.join(", ")} ${tooBig.length > 1 ? "are" : "is"} larger than 10 MB and was skipped.` : "",
    );
    if (ok.length) onFiles(multiple ? ok : ok.slice(0, 1));
  };

  return (
    <div>
      <label
        htmlFor={inputId}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          accept(e.dataTransfer.files);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-dashed px-4 py-7 text-center transition focus-within:border-vp-green ${
          over ? "border-vp-green bg-[#e3f3e5]" : "border-vp-line bg-[#f7faf7]"
        }`}
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6 text-vp-green" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 16V5M7.5 9.5L12 5l4.5 4.5M5 19h14" />
        </svg>
        <span className="font-semibold text-vp-ink">{title}</span>
        <span className="text-xs text-vp-muted">{hint}</span>
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          multiple={multiple}
          className="sr-only"
          onChange={(e) => accept(e.target.files)}
        />
      </label>
      {problem ? (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {problem}
        </p>
      ) : null}
    </div>
  );
}
