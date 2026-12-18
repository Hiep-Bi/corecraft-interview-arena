import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Compass,
  Cpu,
  Layers,
  Wrench,
} from 'lucide-react';
import { ALL_PROBLEMS, PATTERN_ATLAS } from '../data';
import type { PatternAtlasEntry } from '../types';
import { RichText } from './RichText';

interface PatternAtlasViewProps {
  onSelectProblem: (problemId: string) => void;
}

export const PatternAtlasView: React.FC<PatternAtlasViewProps> = ({
  onSelectProblem,
}) => {
  const [category, setCategory] = useState<'ALL' | PatternAtlasEntry['category']>('ALL');

  const filtered =
    category === 'ALL'
      ? PATTERN_ATLAS
      : PATTERN_ATLAS.filter((p) => p.category === category);

  return (
    <div className="atlas-page">
      <div className="atlas-hero">
        <div>
          <div className="eyebrow">
            <Compass size={14} /> BẢN ĐỒ NHẬN DIỆN DẠNG BÀI &amp; PHƯƠNG PHÁP
          </div>
          <h1>Nhìn đề bài → Gọi tên ngay Cấu trúc &amp; Phương pháp</h1>
          <p>
            Sự khác biệt giữa kỹ sư thực thụ và người phụ thuộc vibe-code nằm ở <strong>Pattern Recognition</strong>: đọc ràng buộc là biết ngay bài này thuộc dạng gì, dùng cấu trúc dữ liệu nào, và tránh cạm bẫy gì.
          </p>
        </div>

        <div className="atlas-filter-pills">
          {(
            [
              'ALL',
              'DSA Core',
              'Code Architecture (LLD)',
              'System Design (HLD)',
              'AI / ML Core',
              'LLM & Agent Engineering',
              'AI System Design',
            ] as const
          ).map((cat) => (
              <button
                key={cat}
                type="button"
                className={category === cat ? 'is-active' : ''}
                onClick={() => setCategory(cat)}
              >
                {cat === 'ALL' ? `Tất cả (${PATTERN_ATLAS.length})` : cat}
              </button>
            )
          )}
        </div>
      </div>

      <div className="atlas-grid">
        {filtered.map((entry) => {
          const linkedProblems = entry.relatedProblemIds
            .map((id) => ALL_PROBLEMS.find((p) => p.id === id))
            .filter(Boolean);

          return (
            <div key={entry.id} className={`atlas-card xray-${entry.color}`}>
              <div className="atlas-card-head">
                <span className={`xray-badge-solid xray-${entry.color}`}>
                  {entry.category}
                </span>
                <span className="atlas-complexity">
                  <Cpu size={12} /> {entry.complexity}
                </span>
              </div>

              <h3>{entry.name}</h3>

              <div className="atlas-block">
                <div className="atlas-label">
                  <Compass size={13} /> Dấu hiệu nhận biết trong đề bài:
                </div>
                <ul className="atlas-list">
                  {entry.whenToUse.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="atlas-block">
                <div className="atlas-label">
                  <Wrench size={13} /> Cấu trúc &amp; Công cụ cốt lõi:
                </div>
                <div className="tech-tag-wrap">
                  {entry.coreTools.map((tool) => (
                    <span key={tool} className="tech-pill">
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div className="atlas-block">
                <div className="atlas-label">
                  <Layers size={13} /> Mô hình tư duy (Mental Model):
                </div>
                <p className="atlas-mental"><RichText text={entry.mentalModel} /></p>
              </div>

              <div className="atlas-trap">
                <AlertTriangle size={14} />
                <span>
                  <strong>Cạm bẫy kinh điển:</strong> <RichText text={entry.commonTraps} />
                </span>
              </div>

              <div className="atlas-links">
                <span className="atlas-links-label">Thực hành ngay:</span>
                <div className="atlas-link-btns">
                  {linkedProblems.map(
                    (prob) =>
                      prob && (
                        <button
                          key={prob.id}
                          type="button"
                          className="atlas-prob-btn"
                          onClick={() => onSelectProblem(prob.id)}
                        >
                          #{prob.number} {prob.title}
                          <ArrowRight size={13} />
                        </button>
                      )
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
