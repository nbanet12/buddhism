import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import type { BoardPost } from '../../cms/types';
import { AdminEmpty, AdminModal, AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

type BoardKind = 'news' | 'administration';

const CONFIG: Record<BoardKind, { title: string; lead: string }> = {
  news: {
    title: '공지사항',
    lead: '사이트 공지 게시판을 관리합니다. 저장 시 서버에 반영됩니다.',
  },
  administration: {
    title: '종무 행정',
    lead: '종무 행정 게시판을 관리합니다. 저장 시 서버에 반영됩니다.',
  },
};

const EMPTY_FORM = { title: '', author: '관리자', date: '', body: '', views: 0, pinned: false };

export function BoardAdminPage({ kind }: { kind: BoardKind }) {
  const cfg = CONFIG[kind];
  const { show, node } = useToast();
  const [rows, setRows] = useState<BoardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<BoardPost> | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const refresh = async () => {
    setLoading(true);
    try {
      setRows(await cmsApi.adminListPosts(kind));
    } catch (err) {
      show(err instanceof Error ? err.message : '목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, [kind]);

  const openCreate = () => {
    setEditing({});
    setForm(EMPTY_FORM);
  };

  const openEdit = (row: BoardPost) => {
    setEditing(row);
    setForm({ title: row.title, author: row.author, date: row.date, body: row.body, views: row.views, pinned: !!row.pinned });
  };

  const close = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await cmsApi.adminUpsertPost(kind, { id: editing?.id, ...form });
      await refresh();
      close();
      show('저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const onDelete = async (row: BoardPost) => {
    if (!window.confirm(`「${row.title}」을(를) 삭제할까요?`)) return;
    try {
      await cmsApi.adminDeletePost(row.id);
      await refresh();
      show('삭제되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '삭제에 실패했습니다.');
    }
  };

  return (
    <>
      {node}
      <AdminPageHeader
        title={cfg.title}
        lead={cfg.lead}
        actions={
          <button type="button" className="ad-btn ad-btn--primary" onClick={openCreate}>
            새 글
          </button>
        }
      />
      <AdminPanel title={`목록 (${rows.length})${loading ? ' · 불러오는 중…' : ''}`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>번호</th>
                <th>제목</th>
                <th>작성자</th>
                <th>날짜</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={5} message={loading ? '불러오는 중…' : '등록된 글이 없습니다.'} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.no}</td>
                    <td>{row.title}</td>
                    <td>{row.author}</td>
                    <td>{row.date}</td>
                    <td className="ad-table-actions">
                      <button type="button" onClick={() => openEdit(row)}>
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
      </AdminPanel>

      <AdminModal
        title={editing?.id ? '글 수정' : '새 글'}
        open={editing !== null}
        onClose={close}
        onSubmit={(e) => void onSubmit(e)}
      >
        <Field label="제목">
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
        </Field>
        <Field label="작성자">
          <input value={form.author} onChange={(e) => setForm((f) => ({ ...f, author: e.target.value }))} />
        </Field>
        <Field label="날짜">
          <input value={form.date} placeholder="2026.05.01" onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} />
        </Field>
        {kind === 'news' ? (
          <Field label="상단 고정">
            <label>
              <input type="checkbox" checked={form.pinned} onChange={(e) => setForm((f) => ({ ...f, pinned: e.target.checked }))} /> 고정
            </label>
          </Field>
        ) : null}
        <Field label="본문">
          <textarea rows={10} value={form.body} onChange={(e) => setForm((f) => ({ ...f, body: e.target.value }))} required />
        </Field>
      </AdminModal>
    </>
  );
}
