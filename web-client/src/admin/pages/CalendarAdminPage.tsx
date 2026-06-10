import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import type { CalendarEvent } from '../../cms/types';
import { AdminEmpty, AdminModal, AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

export function CalendarAdminPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState<CalendarEvent[]>([]);
  const [editing, setEditing] = useState<Partial<CalendarEvent> | null>(null);
  const [form, setForm] = useState({ date: '', title: '' });

  const refresh = async () => {
    try {
      setRows(await cmsApi.adminListCalendarEvents());
    } catch (err) {
      show(err instanceof Error ? err.message : '목록을 불러오지 못했습니다.');
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const openCreate = () => {
    setEditing({});
    setForm({ date: '', title: '' });
  };

  const openEdit = (row: CalendarEvent) => {
    setEditing(row);
    setForm({ date: row.date, title: row.title });
  };

  const close = () => setEditing(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await cmsApi.adminUpsertCalendarEvent({ id: editing?.id, ...form });
      await refresh();
      close();
      show('저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const onDelete = async (row: CalendarEvent) => {
    if (!window.confirm(`「${row.title}」 일정을 삭제할까요?`)) return;
    try {
      await cmsApi.adminDeleteCalendarEvent(row.id);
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
        title="행사 일정"
        lead="공지 페이지 달력에 표시됩니다. 날짜 형식: 2026-5-4"
        actions={
          <button type="button" className="ad-btn ad-btn--primary" onClick={openCreate}>
            일정 추가
          </button>
        }
      />
      <AdminPanel title={`목록 (${rows.length})`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>날짜</th>
                <th>행사</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={3} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td className="ad-mono">{row.date}</td>
                    <td>{row.title}</td>
                    <td className="ad-row-actions">
                      <button type="button" className="ad-btn ad-btn--ghost" onClick={() => openEdit(row)}>
                        수정
                      </button>
                      <button type="button" className="ad-btn ad-btn--danger" onClick={() => void onDelete(row)}>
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

      <AdminModal title={editing?.id ? '일정 수정' : '일정 추가'} open={editing !== null} onClose={close} onSubmit={(e) => void onSubmit(e)}>
        <Field label="날짜 (2026-5-4)">
          <input value={form.date} onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))} required />
        </Field>
        <Field label="행사명">
          <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
        </Field>
      </AdminModal>
    </>
  );
}
