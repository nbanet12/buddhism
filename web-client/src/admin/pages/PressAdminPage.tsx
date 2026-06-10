import { useEffect, useState, type FormEvent } from 'react';
import * as pressApi from '../../cms/api';
import type { ScrapedNewsSummary } from '../../lib/scraped-news';
import { formatPressDate } from '../../lib/scraped-news';
import { AdminEmpty, AdminModal, AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

type PressForm = {
  title: string;
  subheading: string;
  description: string;
  authorName: string;
  publishedAt: string;
  thumbnailUrl: string;
  bodyHtml: string;
};

const EMPTY_FORM: PressForm = {
  title: '',
  subheading: '',
  description: '',
  authorName: '관리자',
  publishedAt: '',
  thumbnailUrl: '',
  bodyHtml: '',
};

function toDatetimeLocal(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocal(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const d = new Date(trimmed);
  if (Number.isNaN(d.getTime())) return trimmed;
  return d.toISOString();
}

function sourceLabel(source: string): string {
  return source === 'site' ? '직접 등록' : '불교일보';
}

export function PressAdminPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState<ScrapedNewsSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PressForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const result = await pressApi.adminListPressArticles(page, 30, query || undefined);
      setRows(result.items);
      setTotal(result.total);
    } catch (err) {
      show(err instanceof Error ? err.message : '목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, [page, query]);

  const openCreate = () => {
    setEditingId('');
    setForm(EMPTY_FORM);
  };

  const openEdit = async (row: ScrapedNewsSummary) => {
    try {
      const detail = await pressApi.adminGetPressArticle(row.id);
      setEditingId(row.id);
      setForm({
        title: detail.title,
        subheading: detail.subheading ?? '',
        description: detail.description ?? '',
        authorName: detail.authorName ?? '관리자',
        publishedAt: toDatetimeLocal(detail.publishedAt),
        thumbnailUrl: detail.thumbnailUrl ?? '',
        bodyHtml: detail.bodyHtml ?? '',
      });
    } catch (err) {
      show(err instanceof Error ? err.message : '기사를 불러오지 못했습니다.');
    }
  };

  const close = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      show('제목을 입력해 주세요.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        subheading: form.subheading.trim() || undefined,
        description: form.description.trim() || undefined,
        authorName: form.authorName.trim() || undefined,
        publishedAt: fromDatetimeLocal(form.publishedAt),
        thumbnailUrl: form.thumbnailUrl.trim() || undefined,
        bodyHtml: form.bodyHtml.trim() || undefined,
      };
      if (editingId) {
        await pressApi.adminUpdatePressArticle(editingId, payload);
      } else {
        await pressApi.adminCreatePressArticle(payload);
        setPage(1);
      }
      await refresh();
      close();
      show('저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (row: ScrapedNewsSummary) => {
    if (!window.confirm(`「${row.title}」을(를) 삭제할까요?\n삭제 후에는 복구할 수 없습니다.`)) return;
    try {
      await pressApi.adminDeletePressArticle(row.id);
      await refresh();
      show('삭제되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '삭제에 실패했습니다.');
    }
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setPage(1);
    setQuery(searchInput.trim());
  };

  const totalPages = Math.max(1, Math.ceil(total / 30));
  const modalOpen = editingId !== null;

  return (
    <>
      {node}
      <AdminPageHeader
        title="보도자료"
        lead="사이트 뉴스(/press) 기사를 등록·수정·삭제합니다. 스크랩 기사와 직접 등록 기사가 함께 노출됩니다."
        actions={
          <button type="button" className="ad-btn ad-btn--primary" onClick={openCreate}>
            새 기사
          </button>
        }
      />

      <AdminPanel title={`목록 (${total})${loading ? ' · 불러오는 중…' : ''}`}>
        <form className="ad-inline-search" onSubmit={onSearch}>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="제목·요약 검색"
            aria-label="기사 검색"
          />
          <button type="submit" className="ad-btn">
            검색
          </button>
          {query ? (
            <button
              type="button"
              className="ad-btn ad-btn--ghost"
              onClick={() => {
                setSearchInput('');
                setQuery('');
                setPage(1);
              }}
            >
              초기화
            </button>
          ) : null}
        </form>

        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>번호</th>
                <th>출처</th>
                <th>제목</th>
                <th>작성자</th>
                <th>게재일</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={6} message={loading ? '불러오는 중…' : '등록된 기사가 없습니다.'} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.displayNo}</td>
                    <td>{sourceLabel(row.source)}</td>
                    <td>{row.title}</td>
                    <td>{row.authorName ?? '—'}</td>
                    <td>{formatPressDate(row.publishedAt)}</td>
                    <td className="ad-table-actions">
                      <a href={`/press/article/${row.displayNo}`} target="_blank" rel="noreferrer">
                        보기
                      </a>
                      <button type="button" onClick={() => void openEdit(row)}>
                        수정
                      </button>
                      <button type="button" onClick={() => void onDelete(row)}>
                        삭제
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 ? (
          <div className="ad-pagination">
            <button type="button" className="ad-btn ad-btn--ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
              이전
            </button>
            <span>
              {page} / {totalPages}
            </span>
            <button
              type="button"
              className="ad-btn ad-btn--ghost"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              다음
            </button>
          </div>
        ) : null}
      </AdminPanel>

      <AdminModal
        title={editingId ? '기사 수정' : '새 기사'}
        open={modalOpen}
        onClose={close}
        onSubmit={(e) => void onSubmit(e)}
        submitLabel={saving ? '저장 중…' : '저장'}
      >
        <div className="ad-modal--press">
          <Field label="제목 *">
            <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
          </Field>
          <Field label="부제">
            <input value={form.subheading} onChange={(e) => setForm((f) => ({ ...f, subheading: e.target.value }))} />
          </Field>
          <Field label="요약">
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </Field>
          <div className="ad-field-row">
            <Field label="작성자">
              <input value={form.authorName} onChange={(e) => setForm((f) => ({ ...f, authorName: e.target.value }))} />
            </Field>
            <Field label="게재일">
              <input
                type="datetime-local"
                value={form.publishedAt}
                onChange={(e) => setForm((f) => ({ ...f, publishedAt: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="썸네일 URL">
            <input
              value={form.thumbnailUrl}
              onChange={(e) => setForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
              placeholder="https://…"
            />
          </Field>
          <Field label="본문 HTML">
            <textarea
              rows={14}
              value={form.bodyHtml}
              onChange={(e) => setForm((f) => ({ ...f, bodyHtml: e.target.value }))}
              placeholder="<p>본문…</p>"
            />
          </Field>
        </div>
      </AdminModal>
    </>
  );
}
