import React, { useState } from 'react';
import styles from './styles.module.css';

function OptionButtons({ label, options, value, onChange }) {
  return (
    <div className={styles.controls} role="group" aria-label={label}>
      {options.map(([id, name]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          {name}
        </button>
      ))}
    </div>
  );
}

const layouts = {
  root: ['root = Col([price, rsi, indicators])', 'indicators = Card([Title("기술 지표"), volume])'],
  inside: ['root = Col([price, indicators])', 'indicators = Card([Title("기술 지표"), volume, rsi])'],
  before: ['root = Col([rsi, price, indicators])', 'indicators = Card([Title("기술 지표"), volume])'],
};

const placementOptions = [
  ['root', '처음 위치'],
  ['inside', '지표 카드 안'],
  ['before', '주가 앞'],
];

export function TreeDemo() {
  const [history, setHistory] = useState({ entries: [{ placement: 'root', pinned: false }], cursor: 0 });
  const { entries, cursor } = history;
  const { placement, pinned } = entries[cursor];

  function commit(next) {
    setHistory(previous => ({
      entries: [...previous.entries.slice(0, previous.cursor + 1), next],
      cursor: previous.cursor + 1,
    }));
  }

  function move(next) {
    if (next !== placement) commit({ placement: next, pinned });
  }

  function step(offset) {
    setHistory(previous => ({ ...previous, cursor: previous.cursor + offset }));
  }

  return (
    <section className={styles.demo} aria-label="OpenUI 블록 트리 편집 실습">
      <h3>RSI 블록의 위치를 바꿔 보세요</h3>
      <div className={styles.controls} role="group" aria-label="RSI 배치">
        {placementOptions.map(([value, label]) => (
          <button key={value} type="button" aria-pressed={placement === value} disabled={pinned} onClick={() => move(value)}>{label}</button>
        ))}
        <button type="button" aria-pressed={pinned} onClick={() => commit({ placement, pinned: !pinned })}>RSI 이동 고정</button>
      </div>
      <div className={styles.columns}>
        <div className={styles.tree} aria-label="현재 블록 트리">
          <strong>root</strong>
          <ul>
            {placement === 'before' && <li>RSI</li>}
            <li>주가</li>
            {placement === 'root' && <li>RSI</li>}
            <li>기술 지표
              <ul>
                <li>거래량</li>
                {placement === 'inside' && <li>RSI</li>}
              </ul>
            </li>
          </ul>
        </div>
        <pre aria-label="현재 OpenUI 선언"><code>{layouts[placement].join('\n')}</code></pre>
      </div>
      <div className={styles.controls}>
        <button type="button" disabled={cursor === 0} onClick={() => step(-1)}>되돌리기</button>
        <button type="button" disabled={cursor === entries.length - 1} onClick={() => step(1)}>다시 실행</button>
      </div>
      <p className={styles.caption} aria-live="polite">
        예시 ID <code>block-rsi</code> · 선언 <code>rsi</code> · 부모 <code>{placement === 'inside' ? 'indicators' : 'root'}</code>
        {pinned && ' · 이동 잠김'}
      </p>
    </section>
  );
}

const priceSamples = {
  AAPL: [36, 49, 43, 63, 57, 72, 67, 83],
  MSFT: [29, 42, 54, 45, 61, 71, 68, 77],
};
const volumeSamples = {
  AAPL: [27, 60, 32, 77, 24, 71, 45, 52],
  MSFT: [50, 72, 34, 42, 70, 38, 57, 81],
};

function rsiSample(prices, length) {
  let gains = 0;
  let losses = 0;
  return prices.map((price, index) => {
    if (index === 0) return null;
    const change = price - prices[index - 1];
    const weight = index <= length ? 1 : (length - 1) / length;
    gains = gains * weight + Math.max(change, 0);
    losses = losses * weight + Math.max(-change, 0);
    if (index < length) return null;
    if (gains + losses === 0) return 50;
    return Math.round(100 * gains / (gains + losses));
  });
}

export function BindingDemo() {
  const [ticker, setTicker] = useState('AAPL');
  const [range, setRange] = useState(8);
  const [window, setWindow] = useState(3);
  const prices = priceSamples[ticker].slice(-range);
  const charts = [
    ['주가', prices],
    ['RSI', rsiSample(priceSamples[ticker], window).slice(-range)],
    ['거래량', volumeSamples[ticker].slice(-range)],
  ];

  return (
    <section className={styles.demo} aria-label="공유 상태와 조회 실습">
      <h3>어떤 조건이 어느 패널을 바꾸는지 확인하세요</h3>
      <div className={styles.controls}>
        <label className={styles.select}>연결 종목
          <select value={ticker} onChange={event => setTicker(event.target.value)}>
            {Object.keys(priceSamples).map(symbol => <option key={symbol}>{symbol}</option>)}
          </select>
        </label>
        <label className={styles.select}>표시 구간
          <select value={range} onChange={event => setRange(Number(event.target.value))}>
            <option value={4}>4개</option><option value={8}>8개</option>
          </select>
        </label>
        <label className={styles.select}>RSI 계산 기간
          <select value={window} onChange={event => setWindow(Number(event.target.value))}>
            <option value={2}>2개</option><option value={3}>3개</option>
          </select>
        </label>
      </div>
      <div className={styles.binding} aria-live="polite">
        <code>Query({ticker}, {range}개)</code><span aria-hidden="true">→</span>
        <code>주가 · RSI({window}) · 거래량</code>
      </div>
      <div className={styles.charts}>
        {charts.map(([name, values], index) => (
          <div className={styles.chart} key={name}>
            <strong>{ticker} {name}</strong>
            <div className={styles.bars} data-series={index} role="img" aria-label={name + ' 예시 값 ' + values.map(value => value ?? '계산 전').join(', ')}>
              {values.map((value, position) => <span key={position} style={{ height: (value ?? 0) + '%' }} />)}
            </div>
          </div>
        ))}
      </div>
      <p className={styles.caption}>종목과 구간은 세 패널에 함께 적용됩니다. RSI 기간은 가운데 계산 예시만 바꿉니다. 이 실습은 합성 가격과 거래량을 사용하며 실제 조회는 수행하지 않습니다.</p>
    </section>
  );
}

const flowOptions = [['create', '새 조사'], ['question', '블록에 질문'], ['edit', '선택 편집']];

const flows = {
  create: [
    ['질문 제출', '작업본을 만들고 분석 대화에 요청을 기록합니다. 이어서 LangGraph 스레드를 엽니다.'],
    ['조사와 구성', '요청에 맞는 조회 경로를 실행하고 근거에서 OpenUI 화면 구성을 정합니다.'],
    ['패치 미리보기', '검증된 선언이 도착하면 작업 중인 화면에 차례로 표시합니다.'],
    ['작업본 저장', '완료된 OpenUI 문서와 대화 결과를 저장합니다.'],
  ],
  question: [
    ['블록 선택', '선택한 블록의 식별자와 제목을 전송 내용에 남깁니다.'],
    ['현재 근거 전달', '현재 바인딩과 조회 조건, 선택 블록의 근거 일부를 전송합니다.'],
    ['채팅 답변', '텍스트 또는 인라인 OpenUI를 답변으로 받습니다.'],
    ['대화 기록 저장', '대화에 결과를 기록합니다. 인라인 블록을 명시적으로 추가하면 캔버스가 바뀝니다.'],
  ],
  edit: [
    ['수정 요청', '선택 블록 ID와 현재 OpenUI 프로그램을 함께 보냅니다.'],
    ['선언 병합', '대상 범위와 프로그램 구조를 검사하고 선택한 대상의 선언을 병합합니다.'],
    ['편집 반영', '성공한 전체 변경을 적용하고 이전 스냅샷을 Undo에 기록합니다.'],
    ['작업본 저장', '바뀐 프로그램과 완료 답변을 브라우저 작업본에 기록합니다.'],
  ],
};

export function EditFlowDemo() {
  const [scenario, setScenario] = useState('create');
  const [step, setStep] = useState(0);
  const flow = flows[scenario];
  return (
    <section className={styles.demo} aria-label="질문과 편집 요청 흐름 실습">
      <h3>같은 전송 버튼에서 세 흐름을 따라가 보세요</h3>
      <OptionButtons label="요청 유형" options={flowOptions} value={scenario} onChange={value => { setScenario(value); setStep(0); }} />
      <ol className={styles.steps} aria-label="요청 단계">
        {flow.map(([name], index) => (
          <li key={name}><button type="button" aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>{name}</button></li>
        ))}
      </ol>
      <p className={styles.detail} aria-live="polite">{flow[step][1]}</p>
    </section>
  );
}

const storageOptions = [['draft', '브라우저 작업본'], ['public', '공유 발행본'], ['copy', '가져온 사본']];

const storageViews = {
  draft: { address: '?id=문서ID', data: '현재 조건으로 조회', chat: '이 작업본의 대화', edit: '가능', store: '브라우저 localStorage' },
  public: { address: '?share=공개ID', data: '발행 시점에 저장한 결과', chat: '공유 스냅샷에서 제외', edit: '읽기 전용', store: '서버 SQLite' },
  copy: { address: '?id=새문서ID', data: '사본의 현재 조건으로 다시 조회', chat: '새 스레드에서 시작', edit: '가능', store: '사본을 연 브라우저 localStorage' },
};

export function PublishingDemo() {
  const [mode, setMode] = useState('draft');
  const view = storageViews[mode];
  return (
    <section className={styles.demo} aria-label="작업본과 공유본 비교">
      <h3>같은 캔버스를 세 주소에서 열어 보세요</h3>
      <OptionButtons label="문서 유형" options={storageOptions} value={mode} onChange={setMode} />
      <dl className={styles.properties} aria-live="polite">
        <div><dt>주소</dt><dd><code>{view.address}</code></dd></div>
        <div><dt>표시 데이터</dt><dd>{view.data}</dd></div>
        <div><dt>대화 기록</dt><dd>{view.chat}</dd></div>
        <div><dt>편집</dt><dd>{view.edit}</dd></div>
        <div><dt>저장 위치</dt><dd>{view.store}</dd></div>
      </dl>
    </section>
  );
}
