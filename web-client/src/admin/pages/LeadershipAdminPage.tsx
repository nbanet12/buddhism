import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  adminCreateLeadershipGroup,
  adminCreateLeadershipMember,
  adminDeleteLeadershipGroup,
  adminDeleteLeadershipMember,
  adminFetchLeadership,
  adminUpdateLeadershipDisclaimer,
  adminUpdateLeadershipGroup,
  adminUpdateLeadershipMember,
  isAffiliateGroup,
  leadershipTabLabel,
  type LeadershipGroupRow,
  type LeadershipMemberRow,
  type LeadershipPayload,
} from '../../lib/leadership-api';
import { AdminEmpty, AdminModal, AdminPageHeader, AdminPanel, Field, useToast } from '../shared';

const EMPTY_MEMBER = { role: '', name: '', note: '', sortOrder: '' };
const EMPTY_GROUP = { groupKey: '', title: '', source: '', sortOrder: '' };

export function LeadershipAdminPage() {
  const { show, node } = useToast();
  const [payload, setPayload] = useState<LeadershipPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeGroupId, setActiveGroupId] = useState<string>('');
  const [disclaimer, setDisclaimer] = useState('');
  const [savingDisclaimer, setSavingDisclaimer] = useState(false);

  const [memberModal, setMemberModal] = useState<LeadershipMemberRow | 'new' | null>(null);
  const [memberForm, setMemberForm] = useState(EMPTY_MEMBER);

  const [groupModal, setGroupModal] = useState<'new' | LeadershipGroupRow | null>(null);
  const [groupForm, setGroupForm] = useState(EMPTY_GROUP);

  const refresh = async () => {
    try {
      const data = await adminFetchLeadership();
      setPayload(data);
      setDisclaimer(data.disclaimer);
      if (!activeGroupId && data.groups[0]) {
        setActiveGroupId(data.groups[0].id);
      } else if (activeGroupId && !data.groups.some((g) => g.id === activeGroupId) && data.groups[0]) {
        setActiveGroupId(data.groups[0].id);
      }
    } catch (err) {
      show(err instanceof Error ? err.message : '목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const activeGroup = useMemo(
    () => payload?.groups.find((g) => g.id === activeGroupId) ?? payload?.groups[0] ?? null,
    [payload, activeGroupId],
  );

  const openNewMember = () => {
    if (!activeGroup) return;
    setMemberModal('new');
    setMemberForm(EMPTY_MEMBER);
  };

  const openEditMember = (row: LeadershipMemberRow) => {
    setMemberModal(row);
    setMemberForm({
      role: row.role,
      name: row.name,
      note: row.note ?? '',
      sortOrder: String(row.sortOrder),
    });
  };

  const saveMember = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    const input = {
      role: memberForm.role.trim(),
      name: memberForm.name.trim(),
      note: memberForm.note.trim() || undefined,
      sortOrder: memberForm.sortOrder.trim() ? Number(memberForm.sortOrder) : undefined,
    };
    try {
      if (memberModal === 'new') {
        await adminCreateLeadershipMember(activeGroup.id, input);
      } else if (memberModal) {
        await adminUpdateLeadershipMember(memberModal.id, input);
      }
      setMemberModal(null);
      await refresh();
      show('저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const removeMember = async (row: LeadershipMemberRow) => {
    if (!window.confirm(`「${row.role} · ${row.name}」을(를) 삭제할까요?`)) return;
    try {
      await adminDeleteLeadershipMember(row.id);
      await refresh();
      show('삭제되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '삭제에 실패했습니다.');
    }
  };

  const openNewGroup = () => {
    setGroupModal('new');
    setGroupForm({
      ...EMPTY_GROUP,
      sortOrder: String((payload?.groups.length ?? 0) + 1),
    });
  };

  const openEditGroup = (group: LeadershipGroupRow) => {
    setGroupModal(group);
    setGroupForm({
      groupKey: group.groupKey,
      title: group.title,
      source: group.source ?? '',
      sortOrder: String(group.sortOrder),
    });
  };

  const saveGroup = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (groupModal === 'new') {
        await adminCreateLeadershipGroup({
          groupKey: groupForm.groupKey.trim(),
          title: groupForm.title.trim(),
          source: groupForm.source.trim() || undefined,
          sortOrder: groupForm.sortOrder.trim() ? Number(groupForm.sortOrder) : undefined,
        });
      } else if (groupModal) {
        await adminUpdateLeadershipGroup(groupModal.id, {
          title: groupForm.title.trim(),
          source: groupForm.source.trim() || undefined,
          sortOrder: groupForm.sortOrder.trim() ? Number(groupForm.sortOrder) : undefined,
        });
      }
      setGroupModal(null);
      await refresh();
      show('그룹이 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    }
  };

  const removeGroup = async (group: LeadershipGroupRow) => {
    if (!window.confirm(`「${group.title}」 그룹과 구성원을 모두 삭제할까요?`)) return;
    try {
      await adminDeleteLeadershipGroup(group.id);
      await refresh();
      show('그룹이 삭제되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '삭제에 실패했습니다.');
    }
  };

  const saveDisclaimer = async () => {
    setSavingDisclaimer(true);
    try {
      const data = await adminUpdateLeadershipDisclaimer(disclaimer.trim());
      setPayload(data);
      show('안내 문구가 저장되었습니다.');
    } catch (err) {
      show(err instanceof Error ? err.message : '저장에 실패했습니다.');
    } finally {
      setSavingDisclaimer(false);
    }
  };

  const roleLabel = activeGroup && isAffiliateGroup(activeGroup) ? '단체명' : '직함';
  const nameLabel = activeGroup && isAffiliateGroup(activeGroup) ? '대표·담당' : '성명';

  return (
    <>
      {node}
      <AdminPageHeader
        title="조직 및 임원"
        lead="회원단체 페이지의 「조직 및 임원」 섹션에 반영됩니다. 직함·구성원·그룹(탭)을 자유롭게 추가·수정·삭제할 수 있습니다."
        actions={
          <>
            <button type="button" className="ad-btn ad-btn--ghost" onClick={openNewGroup}>
              그룹 추가
            </button>
            <button type="button" className="ad-btn ad-btn--primary" onClick={openNewMember} disabled={!activeGroup}>
              구성원 추가
            </button>
          </>
        }
      />

      <AdminPanel title="페이지 안내 문구">
        <Field label="상단 안내 (disclaimer)">
          <textarea rows={3} value={disclaimer} onChange={(e) => setDisclaimer(e.target.value)} />
        </Field>
        <div className="ad-form-actions">
          <button type="button" className="ad-btn ad-btn--primary" onClick={() => void saveDisclaimer()} disabled={savingDisclaimer}>
            {savingDisclaimer ? '저장 중…' : '안내 문구 저장'}
          </button>
        </div>
      </AdminPanel>

      <div className="ad-leadership-workspace">
        <AdminPanel title="조직 그룹 (탭)">
          <div className="ad-leadership-tabs">
            {payload?.groups.map((group) => (
              <button
                key={group.id}
                type="button"
                className={group.id === activeGroup?.id ? 'active' : ''}
                onClick={() => setActiveGroupId(group.id)}
              >
                {leadershipTabLabel(group)}
              </button>
            ))}
          </div>
          {activeGroup ? (
            <div className="ad-leadership-group-meta">
              <div>
                <strong>{activeGroup.title}</strong>
                {activeGroup.source ? <span className="ad-muted"> · {activeGroup.source}</span> : null}
                <code className="ad-mono ad-leadership-key">{activeGroup.groupKey}</code>
              </div>
              <div className="ad-form-actions ad-form-actions--inline">
                <button type="button" className="ad-btn ad-btn--ghost" onClick={() => openEditGroup(activeGroup)}>
                  그룹 수정
                </button>
                <button type="button" className="ad-btn ad-btn--ghost ad-btn--danger" onClick={() => void removeGroup(activeGroup)}>
                  그룹 삭제
                </button>
              </div>
            </div>
          ) : null}
        </AdminPanel>

        <AdminPanel title={activeGroup ? `${activeGroup.title} 구성원` : '구성원'}>
          <div className="ad-table-wrap">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>순서</th>
                  <th>{roleLabel}</th>
                  <th>{nameLabel}</th>
                  <th>비고</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {!activeGroup || activeGroup.members.length === 0 ? (
                  <AdminEmpty
                    colSpan={5}
                    message={loading ? '불러오는 중…' : '등록된 구성원이 없습니다. 「구성원 추가」로 직함을 등록하세요.'}
                  />
                ) : (
                  activeGroup.members.map((row) => (
                    <tr key={row.id}>
                      <td>{row.sortOrder}</td>
                      <td>{row.role}</td>
                      <td>{row.name}</td>
                      <td className="ad-clip">{row.note ?? '—'}</td>
                      <td className="ad-actions">
                        <button type="button" className="ad-btn ad-btn--ghost" onClick={() => openEditMember(row)}>
                          수정
                        </button>
                        <button type="button" className="ad-btn ad-btn--ghost ad-btn--danger" onClick={() => void removeMember(row)}>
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
      </div>

      {memberModal ? (
        <AdminModal
          title={memberModal === 'new' ? '구성원 추가' : '구성원 수정'}
          open
          onClose={() => setMemberModal(null)}
          onSubmit={(e) => void saveMember(e)}
        >
          <Field label={roleLabel}>
            <input value={memberForm.role} onChange={(e) => setMemberForm((f) => ({ ...f, role: e.target.value }))} required />
          </Field>
          <Field label={nameLabel}>
            <input value={memberForm.name} onChange={(e) => setMemberForm((f) => ({ ...f, name: e.target.value }))} required />
          </Field>
          <Field label="비고">
            <input value={memberForm.note} onChange={(e) => setMemberForm((f) => ({ ...f, note: e.target.value }))} placeholder="겸임 등" />
          </Field>
          <Field label="표시 순서">
            <input
              type="number"
              min={0}
              value={memberForm.sortOrder}
              onChange={(e) => setMemberForm((f) => ({ ...f, sortOrder: e.target.value }))}
              placeholder="비우면 맨 뒤"
            />
          </Field>
        </AdminModal>
      ) : null}

      {groupModal ? (
        <AdminModal
          title={groupModal === 'new' ? '조직 그룹 추가' : '조직 그룹 수정'}
          open
          onClose={() => setGroupModal(null)}
          onSubmit={(e) => void saveGroup(e)}
        >
          {groupModal === 'new' ? (
            <Field label="그룹 키 (영문, 탭 식별용)">
              <input
                value={groupForm.groupKey}
                onChange={(e) => setGroupForm((f) => ({ ...f, groupKey: e.target.value }))}
                placeholder="예: advisory"
                required
              />
            </Field>
          ) : null}
          <Field label="그룹 제목 (탭·패널 제목)">
            <input value={groupForm.title} onChange={(e) => setGroupForm((f) => ({ ...f, title: e.target.value }))} required />
          </Field>
          <Field label="출처 표기">
            <input value={groupForm.source} onChange={(e) => setGroupForm((f) => ({ ...f, source: e.target.value }))} placeholder="불교일보 현항 (2025-04-01)" />
          </Field>
          <Field label="탭 순서">
            <input
              type="number"
              min={0}
              value={groupForm.sortOrder}
              onChange={(e) => setGroupForm((f) => ({ ...f, sortOrder: e.target.value }))}
            />
          </Field>
        </AdminModal>
      ) : null}
    </>
  );
}
