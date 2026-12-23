'use client'

import CodeMirror from '@uiw/react-codemirror'
import { python } from '@codemirror/lang-python'
import { useEffect, useState } from 'react'

const BASE = '/playground/nanonet/python/'
const extensions = [python()]

/**
 * Read-only view of the Python that runs in the playground, fetched from the
 * same files the worker loads.
 */
export function CodePanel({ files }: { files: { path: string; label: string }[] }) {
  const [active, setActive] = useState(files[0].path)
  const [sources, setSources] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!files.some((file) => file.path === active)) setActive(files[0].path)
  }, [files, active])

  useEffect(() => {
    if (sources[active] !== undefined) return
    let cancelled = false
    fetch(BASE + active)
      .then((response) => (response.ok ? response.text() : Promise.reject(new Error(String(response.status)))))
      .then((text) => !cancelled && setSources((current) => ({ ...current, [active]: text })))
      .catch(() => !cancelled && setSources((current) => ({ ...current, [active]: '# Could not load this file.' })))
    return () => {
      cancelled = true
    }
  }, [active, sources])

  return (
    <div className="overflow-hidden rounded-2xl border border-border">
      <div role="tablist" aria-label="Source files" className="flex flex-wrap gap-1 border-b border-border bg-secondary/40 p-1.5">
        {files.map((file) => (
          <button
            key={file.path}
            type="button"
            role="tab"
            aria-selected={active === file.path}
            onClick={() => setActive(file.path)}
            className={`rounded-full px-3.5 py-1.5 font-mono text-xs transition-colors ${
              active === file.path ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {file.label}
          </button>
        ))}
        <span className="ml-auto self-center pr-2 text-xs text-muted-foreground">Read-only</span>
      </div>
      <CodeMirror
        value={sources[active] ?? ''}
        extensions={extensions}
        theme="dark"
        editable={false}
        readOnly
        maxHeight="460px"
        basicSetup={{ foldGutter: false, highlightActiveLine: false, highlightActiveLineGutter: false }}
        className="text-[13px]"
      />
    </div>
  )
}
