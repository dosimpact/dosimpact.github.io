import React, { useState } from 'react';
import styles from './styles.module.css';

function OptionButtons({ label, options, value, onChange }) {
  return (
    <div className={styles.controls} role="group" aria-label={label}>
      {options.map(option => (
        <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}

const layoutOptions = [
  { value: 'grid', label: 'Grafana식 고정 캔버스' },
  { value: 'tree', label: '리서치 캔버스' },
];

export function LayoutDemo() {
  const [layout, setLayout] = useState('grid');
  const [grouped, setGrouped] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [pinned, setPinned] = useState(true);
  return (
    <section className={styles.demo} aria-label="캔버스 배치 체험">
      <h3>배치 모델을 바꿔 보기</h3>
      <OptionButtons label="배치 모델" options={layoutOptions} value={layout} onChange={setLayout} />
      {layout === 'grid' ? (
        <>
          <div className={styles.controls}>
            <button type="button" aria-pressed={narrow} onClick={() => setNarrow(value => !value)}>좁은 화면</button>
            <button type="button" aria-pressed={pinned} onClick={() => setPinned(value => !value)}>주가 패널 고정</button>
          </div>
          <div className={styles.grid} data-narrow={narrow} aria-label="그리드 배치 예시">
            <div className={styles.tile}><strong>주가</strong><code>x:0 / y:0 / w:16 / h:8</code>{pinned && <span>고정</span>}</div>
            <div className={styles.tile}><strong>RSI</strong><code>x:16 / y:0 / w:8 / h:8</code></div>
            <div className={styles.tile}><strong>거래량</strong><code>x:0 / y:8 / w:24 / h:4</code></div>
          </div>
          <p className={styles.caption} aria-live="polite">{narrow ? '패널을 한 열로 표시합니다. 저장된 좌표는 그대로입니다.' : '패널을 저장된 24열 좌표에 배치합니다.'}</p>
        </>
      ) : (
        <>
          <div className={styles.controls}><button type="button" aria-pressed={grouped} onClick={() => setGrouped(value => !value)}>RSI를 지표 그룹 안으로 이동</button></div>
          <div className={styles.tree} aria-label="OpenUI 블록 트리">
            <strong>root</strong>
            <ul>
              <li>주가</li>
              {!grouped && <li>RSI</li>}
              <li>지표 그룹<ul>{grouped && <li>RSI</li>}<li>거래량</li></ul></li>
            </ul>
          </div>
          <p className={styles.caption} aria-live="polite">RSI의 부모는 <code>{grouped ? 'indicatorGroup' : 'root'}</code>입니다.</p>
        </>
      )}
    </section>
  );
}

const samples = {
  AAPL: [[35, 48, 42, 60, 55, 75, 69, 82], [43, 53, 49, 62, 59, 70, 63, 74], [27, 60, 32, 77, 24, 71, 45, 52]],
  MSFT: [[29, 42, 55, 48, 61, 72, 69, 77], [36, 49, 57, 51, 62, 66, 62, 68], [50, 72, 34, 42, 70, 38, 57, 81]],
};

export function BindingDemo() {
  const [ticker, setTicker] = useState('AAPL');
  return (
    <section className={styles.demo} aria-label="공유 종목 상태 체험">
      <h3>종목 하나로 세 패널 갱신하기</h3>
      <label className={styles.select}>연결 종목
        <select value={ticker} onChange={event => setTicker(event.target.value)}>
          {Object.keys(samples).map(symbol => <option key={symbol}>{symbol}</option>)}
        </select>
      </label>
      <div className={styles.binding} aria-live="polite"><code>$ticker = "{ticker}"</code><span aria-hidden="true">→</span><code>priceQuery($ticker)</code></div>
      <div className={styles.charts}>
        {samples[ticker].map((values, index) => {
          const name = ['주가', 'RSI', '거래량'][index];
          return (
            <div className={styles.chart} key={name}>
              <strong>{ticker} {name}</strong>
              <div className={styles.bars} data-series={index} role="img" aria-label={name + ' 예시 값: ' + values.join(', ')}>
                {values.map((value, position) => <span key={position} style={{ height: value + '%' }} />)}
              </div>
            </div>
          );
        })}
      </div>
      <p className={styles.caption}>세 패널은 같은 종목과 가격 조회를 참조합니다. 차트는 바인딩 설명용 예시 데이터입니다.</p>
    </section>
  );
}

const flows = {
  move: [
    ['블록 드롭', '그리드가 이동할 블록 ID와 대상의 앞·뒤·내부 위치를 전달합니다.'],
    ['moveCanvasBlock', '프로그램의 자식 순서를 바꿉니다. 고정된 블록과 순환 참조는 이동할 수 없습니다.'],
    ['apply', '변경 전 스냅샷을 Undo 목록에 넣습니다.'],
    ['persist', '바뀐 문서를 화면에 반영하고 브라우저에 저장합니다.'],
  ],
  agent: [
    ['질문 전송', '현재 프로그램, 선택 블록, 조회 근거와 최근 대화를 LangGraph에 전달합니다.'],
    ['패치 검증', '선택 범위를 검사하고 선언 단위로 병합합니다. 새 구성은 미리보기에 표시할 수 있습니다.'],
    ['apply', '정상 완료 시 변경을 한 번에 적용하고 Undo에 이전 상태를 기록합니다.'],
    ['persist', '최종 캔버스와 대화 기록을 작업본에 저장합니다.'],
  ],
};

export function EditFlowDemo() {
  const [scenario, setScenario] = useState('move');
  const [step, setStep] = useState(0);
  const flow = flows[scenario];
  return (
    <section className={styles.demo} aria-label="편집과 저장 단계 체험">
      <h3>편집이 저장에 도달하는 과정</h3>
      <OptionButtons label="편집 시작점" options={[{ value: 'move', label: '사용자 드롭' }, { value: 'agent', label: '에이전트 패치' }]}
        value={scenario} onChange={value => { setScenario(value); setStep(0); }} />
      <ol className={styles.steps} aria-label="저장 단계">
        {flow.map(([name], index) => (
          <li key={name}><button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>{name}</button></li>
        ))}
      </ol>
      <p className={styles.detail} aria-live="polite">{flow[step][1]}</p>
    </section>
  );
}
