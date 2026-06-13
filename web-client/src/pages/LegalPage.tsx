import termsMd from '../data/page-data/terms.md?raw';
import privacyMd from '../data/page-data/privacy.md?raw';
import { markdownToHtml } from '../lib/markdown';

const LEGAL_DOCS = {
  terms: { label: '이용약관', md: termsMd },
  privacy: { label: '개인정보 처리방침', md: privacyMd },
} as const;

export type LegalDocId = keyof typeof LEGAL_DOCS;

export function LegalPage({ docId }: { docId: LegalDocId }) {
  const doc = LEGAL_DOCS[docId];

  return (
    <main className="legal-page">
      <article className="legal-doc">
        <div
          className="legal-doc-body"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(doc.md) }}
        />
      </article>
    </main>
  );
}
