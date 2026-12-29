import { NodeViewWrapper, type NodeViewProps } from "@tiptap/react";
import { useRef } from "react";
import { ImageIcon, PenLine, Upload } from "lucide-react";
import { getPlaceholderDef } from "@/lib/contractPlaceholders";
import { useContractPlaceholder } from "../ContractPlaceholderContext";
import { useUploadFile } from "@/services/api/documents.api";

const INLINE_SIG_MIN_W = 80;
const INLINE_SIG_MIN_H = 32;

const PlaceholderNodeView = ({ node, updateAttributes, editor }: NodeViewProps) => {
  const key = node.attrs.key as string;
  const def = getPlaceholderDef(key);
  const { mode, values, onImageSelect } = useContractPlaceholder();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fixedInputRef = useRef<HTMLInputElement>(null);
  const { mutateAsync: uploadFile } = useUploadFile();

  const value = values[key];
  const label = def?.label ?? key;

  if (!def) {
    return (
      <NodeViewWrapper as="span" className="text-destructive underline decoration-wavy">
        Unknown placeholder: {key}
      </NodeViewWrapper>
    );
  }

  // --- Inline signature placeholders ---
  if (def.kind === "inlineSignature") {
    const isFixed = key === "inlineSignatureFixed";
    const fixedImageUrl = node.attrs.imageUrl as string | null;
    const sigValue = isFixed ? fixedImageUrl : values.signatureImage;

    const handleFixedUpload = async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      const uploaded = await uploadFile(formData);
      updateAttributes({ imageUrl: uploaded.url });
    };

    // Authoring mode (editable editor)
    if (editor.isEditable) {
      if (isFixed) {
        return (
          <NodeViewWrapper as="span" className="inline-block align-middle" contentEditable={false}>
            {fixedImageUrl ? (
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); fixedInputRef.current?.click(); }}
                className="inline-flex items-center justify-center rounded border border-dashed border-violet-400 bg-violet-50 hover:border-violet-600"
                style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H }}
              >
                <img src={fixedImageUrl} alt="Fixed signature" className="object-contain" style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, maxHeight: 48, maxWidth: 160 }} />
              </button>
            ) : (
              <button
                type="button"
                onMouseDown={(e) => { e.preventDefault(); fixedInputRef.current?.click(); }}
                className="inline-flex items-center justify-center gap-1 rounded border border-dashed border-violet-400 bg-violet-50 text-xs font-medium text-violet-600 cursor-pointer hover:border-violet-600"
                style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, padding: "2px 6px" }}
              >
                <Upload className="h-3 w-3" />
                Upload Sig
              </button>
            )}
            <input
              ref={fixedInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFixedUpload(file);
                e.target.value = "";
              }}
            />
          </NodeViewWrapper>
        );
      }
      return (
        <NodeViewWrapper
          as="span"
          className="inline-flex items-center justify-center gap-1 rounded border border-dashed border-violet-400 bg-violet-50 align-middle text-xs font-medium text-violet-600"
          style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, padding: "2px 6px" }}
          contentEditable={false}
        >
          <PenLine className="h-3 w-3" />
          Intern Sig
        </NodeViewWrapper>
      );
    }

    // Template preview mode
    if (mode === "template") {
      return (
        <NodeViewWrapper
          as="span"
          className="inline-flex items-center justify-center gap-1 rounded border border-dashed border-violet-400 bg-violet-50 align-middle text-xs font-medium text-violet-600"
          style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, padding: "2px 6px" }}
        >
          {isFixed && fixedImageUrl ? (
            <img src={fixedImageUrl} alt="Signature" className="object-contain" style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, maxHeight: 48, maxWidth: 160 }} />
          ) : (
            <>
              <PenLine className="h-3 w-3" />
              {isFixed ? "Fixed Sig" : "Intern Sig"}
            </>
          )}
        </NodeViewWrapper>
      );
    }

    // Fill mode
    if (sigValue) {
      return (
        <NodeViewWrapper as="span" className="inline-block align-middle">
          <img
            src={sigValue}
            alt={label}
            className="inline-block object-contain"
            style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, maxHeight: 48, maxWidth: 160 }}
          />
        </NodeViewWrapper>
      );
    }

    if (!isFixed && onImageSelect) {
      return (
        <NodeViewWrapper as="span" className="inline-block align-middle">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1 rounded border-2 border-dashed border-muted-foreground/40 bg-muted/40 text-xs text-muted-foreground hover:border-primary hover:text-primary cursor-pointer"
            style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, padding: "2px 6px" }}
          >
            <PenLine className="h-3 w-3" />
            Sign
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onImageSelect?.("signatureImage", file);
            }}
          />
        </NodeViewWrapper>
      );
    }

    return (
      <NodeViewWrapper as="span" className="inline-block align-middle">
        <span
          className="inline-flex items-center justify-center rounded border border-dashed border-muted-foreground/30 text-xs text-muted-foreground"
          style={{ minWidth: INLINE_SIG_MIN_W, minHeight: INLINE_SIG_MIN_H, padding: "2px 6px" }}
        >
          {isFixed ? "Signature" : "Pending"}
        </span>
      </NodeViewWrapper>
    );
  }

  // Template authoring / preview mode: always show a labeled chip, never a fake value.
  if (mode === "template") {
    if (def.kind === "image") {
      return (
        <NodeViewWrapper
          as="span"
          className="inline-flex h-16 w-40 items-center justify-center gap-1 rounded border border-dashed border-primary/50 bg-primary/5 align-middle text-xs font-medium text-primary"
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {label}
        </NodeViewWrapper>
      );
    }
    return (
      <NodeViewWrapper
        as="span"
        className="inline-flex items-center rounded bg-primary/10 px-1.5 py-0.5 align-middle text-sm font-medium text-primary"
      >
        {label}
      </NodeViewWrapper>
    );
  }

  // Fill mode: show the real (or pending) value.
  if (def.kind === "image") {
    const interactive = !value && !!onImageSelect;
    return (
      <NodeViewWrapper as="span" className="inline-block align-middle">
        {value ? (
          <img
            src={value}
            alt={label}
            className="inline-block h-16 max-w-[12rem] object-contain"
          />
        ) : interactive ? (
          <>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex h-16 w-40 cursor-pointer items-center justify-center gap-1 rounded border-2 border-dashed border-muted-foreground/40 bg-muted/40 text-xs text-muted-foreground hover:border-primary hover:text-primary"
            >
              <ImageIcon className="h-3.5 w-3.5" />
              Click to attach {label.toLowerCase()}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onImageSelect?.(key, file);
              }}
            />
          </>
        ) : (
          <span className="flex h-16 w-40 items-center justify-center rounded border border-dashed border-muted-foreground/30 text-xs text-muted-foreground">
            {label} pending
          </span>
        )}
      </NodeViewWrapper>
    );
  }

  return (
    <NodeViewWrapper as="span" className="align-middle">
      {value || <span className="text-muted-foreground/60">[{label}]</span>}
    </NodeViewWrapper>
  );
};

export default PlaceholderNodeView;
