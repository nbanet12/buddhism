import { useEffect, useState, type FormEvent } from 'react';
import * as cmsApi from '../../cms/api';
import type { MemberGroup } from '../../cms/types';
import { AdminEmpty, AdminModal, AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

const EMPTY = { branch: '서울', name: '', representative: '', address: '', phone: '', activities: '' };

export function MembersAdminPage() {
  const { show, node } = useToast();
  const [rows, setRows] = useState<MemberGroup[]>([]);
  const [editing, setEditing] = useState<Partial<MemberGroup> | null>(null);
  const [form, setForm] = useState(EMPTY);

  const refresh = async () => {
    try {
      setRows(await cmsApi.adminListMemberOrganizations());
    } catch (err) {
      show(err instanceof Error ? err.message : '목록을 불러오지 못했습니다.');
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const openCreate = () => {
    setEditing({});
    setForm(EMPTY);
  };

  const openEdit = (row: MemberGroup) => {
    setEditing(row);
    setForm({
      branch: row.branch,
      name: row.name,
      representative: row.representative,
      address: row.address,
      phone: row.phone ?? '',
      activities: row.activities ?? '',
    });
  };

  const close = () => setEditing(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await cmsApi.adminUpsertMemberOrganization({ id: editing?.id, orgNo: editing?.orgNo, ...form });
      await refresh();
      close();
      show('저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const onDelete = async (row: MemberGroup) => {
    if (!window.confirm(`「${row.name}」을(를) 삭제할까요?`)) return;
    try {
      await cmsApi.adminDeleteMemberOrganization(row.id);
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
        title="회원단체"
        lead="회원단체 목록 페이지에 반영됩니다. 서버 DB에 저장됩니다."
        actions={
          <button type="button" className="ad-btn ad-btn--primary" onClick={openCreate}>
            단체 추가
          </button>
        }
      />
      <AdminPanel title={`목록 (${rows.length})`}>
        <div className="ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>순번</th>
                <th>지부</th>
                <th>단체명</th>
                <th>대표</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 ? (
                <AdminEmpty colSpan={5} />
              ) : (
                rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.orgNo ?? '—'}</td>
                    <td>{row.branch}</td>
                    <td>{row.name}</td>
                    <td>{row.representative}</td>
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

      <AdminModal title={editing?.id ? '단체 수정' : '단체 추가'} open={editing !== null} onClose={close} onSubmit={(e) => void onSubmit(e)}>
        <Field label="지부">
          <input value={form.branch} onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))} required />
        </Field>
        <Field label="단체명">
          <input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
        </Field>
        <Field label="대표자">
          <input value={form.representative} onChange={(e) => setForm((f) => ({ ...f, representative: e.target.value }))} required />
        </Field>
        <Field label="주소">
          <input value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} required />
        </Field>
        <Field label="연락처">
          <input value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} />
        </Field>
        <Field label="활동">
          <textarea rows={3} value={form.activities} onChange={(e) => setForm((f) => ({ ...f, activities: e.target.value }))} />
        </Field>
      </AdminModal>
    </>
  );
}
