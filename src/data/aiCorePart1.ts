import type { CodingProblem } from '../types';

export const AI_CORE_PART1: CodingProblem[] = [
  {
    id: 'ai-stable-softmax',
    number: 51,
    track: 'ai-core',
    topic: 'Neural Math & Stability',
    title: 'Numerically Stable Softmax & Log-Sum-Exp',
    subtitle: 'Chuyển logits thành xác suất KHÔNG bị tràn `Infinity/NaN` bằng kỹ thuật Max-Shift',
    difficulty: 'Easy',
    companies: ['OpenAI', 'Google DeepMind', 'Anthropic', 'Meta AI'],
    primaryPattern: 'Log-Sum-Exp Max-Shift Trick (Numerical Stability)',
    techniques: ['Subtract `max(logits)`', 'Translation Invariance', 'Probability Normalization'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Viết hàm `stableSoftmax(logits)` chuyển vector số thực `logits` thành phân phối xác suất tổng bằng `1.0`. **Thử thách thực tế**: Nếu viết công thức sách giáo khoa `Math.exp(x) / sum(Math.exp)` rồi gặp `logits = [1000, 1001, 1002]`, `Math.exp(1000)` lập tức tràn thành `Infinity` và `Infinity / Infinity = NaN` làm sập toàn bộ quá trình huấn luyện LLM!',
    realContext:
      'Max-Shift Softmax là dòng code đầu tiên trong mọi CUDA FlashAttention kernel và tầng đầu ra của mọi mô hình phân loại / LLM (vocabulary 128,000 token).',
    constraints: ['Phải chạy chuẩn cả với logits cực lớn `[1000, 1001]` và cực âm `[-1000, -999]`'],
    examples: [
      { input: 'logits = [1000, 1001, 1002]', output: '[0.0900, 0.2447, 0.6652]', explanation: 'Trừ max=1002 đưa về [-2, -1, 0] -> không bao giờ overflow hay underflow về 0/0!' },
    ],
    signals: [
      { trigger: 'Tính hàm mũ `exp(x)` trên vector số thực có thể rất lớn hoặc rất âm', meaning: '`exp(x - c) / sum(exp(x_j - c)) === exp(x) / sum(exp(x_j))` (bất biến tịnh tiến).', leadsTo: 'Trừ `maxVal` khỏi mọi phần tử trước khi gọi `Math.exp`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Softmax ngây thơ `exp(x) / sum(exp)`', approach: 'Tính thẳng lũy thừa cơ số e.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Tràn `Infinity/NaN` ngay khi `logit > 709` trong IEEE-754 float64 (và chỉ `> 11` trong FP16!).' },
      { stage: 'Bước 2 — Max-Shift Softmax (Optimal)', approach: 'Tìm `maxVal`, tính `exp(x - maxVal)` -> mọi số mũ `<= 0` nên kết quả nằm gọn trong `(0, 1]` và có ít nhất 1 phần tử bằng `e^0 = 1` -> mẫu số luôn `>= 1`!', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Miễn nhiễm 100% với cả Overflow lẫn Underflow chia 0!', isOptimal: true },
    ],
    starterCode: `function stableSoftmax(logits) {\n  // Trừ maxVal trước khi tính Math.exp để tránh tràn số\n  \n}`,
    referenceSolution: `function stableSoftmax(logits) {
  if (logits.length === 0) return [];

  let maxVal = -Infinity;
  for (const x of logits) {
    if (x > maxVal) maxVal = x;
  }

  const exps = new Array(logits.length);
  let sum = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp(logits[i] - maxVal);
    exps[i] = e;
    sum += e;
  }

  return exps.map((e) => e / sum);
}`,
    xrayAnnotations: [
      {
        id: 'sm-1',
        startLine: 4,
        endLine: 7,
        title: 'Tìm `maxVal` Bằng Vòng lặp (Tránh `Math.max(...logits)` Stack Overflow!)',
        badge: 'Safe Max Scan',
        color: 'cyan',
        mustUnderstand: 'Tại sao không viết `Math.max(...logits)`? Với từ điển LLM có `128,256` token (Llama-3), toán tử spread `...logits` đẩy 128K tham số lên Call Stack JS và ném **`RangeError: Maximum call stack size exceeded`**!',
        dryRunTrace: '`[1000, 1001, 1002]` -> `maxVal = 1002`.',
        whatIsUsed: 'Vòng lặp `for` đơn giản tìm `maxVal` trong O(N) thời gian, O(1) stack.',
        methodApplied: 'Stack-Safe Reduction.',
        whyHere: 'Chuẩn production cho vector kích thước lớn hàng trăm nghìn chiều.',
        pitfall: 'Dùng `Math.max(...arr)` trên vocabulary 100K token sẽ crash ngay lập tức!',
        localComplexity: 'O(N)',
      },
      {
        id: 'sm-2',
        startLine: 9,
        endLine: 17,
        title: 'Bất biến Tịnh tiến: `exp(x_i - maxVal) ∈ (0, 1]` và `sum >= 1`',
        badge: 'Max-Shift Invariant',
        color: 'emerald',
        mustUnderstand: 'Khi trừ `maxVal`:\n1. Phần tử lớn nhất có số mũ `0` -> `exp(0) = 1.0` -> **mẫu số `sum` LUÔN >= 1.0**, không bao giờ bị lỗi chia `0 / 0` (kể cả khi đầu vào là `[-1000, -1001]`)!\n2. Mọi phần tử khác có số mũ `<= 0` -> `exp(...) <= 1.0` -> **không bao giờ tràn `Infinity`**!',
        dryRunTrace: '`[-1000, -1001]` trừ `-1000` thành `[0, -1]` -> `exps = [1, 0.3679]`, `sum = 1.3679` -> `[0.731, 0.269]`!',
        whatIsUsed: '`Math.exp(logits[i] - maxVal)` và chuẩn hóa `e / sum`.',
        methodApplied: 'Translation-Invariant Log-Sum-Exp Normalization.',
        whyHere: 'Giữ nguyên 100% giá trị toán học nhưng tuyệt đối ổn định số học float.',
        pitfall: 'Quên dùng chung kỹ thuật này trong FlashAttention / Cross-Entropy loss sẽ tạo `NaN` sau vài bước training!',
        localComplexity: 'O(N) time & space',
      },
    ],
    realWorldMappings: [
      { system: 'PyTorch `F.softmax` / FlashAttention-2', whereUsed: 'Online Softmax Tiling', detail: 'FlashAttention thậm chí cập nhật `running_max` theo từng block SRAM (Online Softmax) mà không cần đọc toàn bộ ma trận `QK^T` vào HBM!' },
    ],
    followUps: [
      { question: 'Online Softmax trong FlashAttention hoạt động thế nào khi chỉ thấy từng khối (tile) của vector?', direction: 'Duy trì `(m_old, l_old)`. Khi gặp block mới có max `m_new = max(m_old, block_max)`, nhân lại mẫu số cũ bằng `l_old * exp(m_old - m_new)` rồi cộng thêm block mới!' },
    ],
    testCases: [
      { id: 'sm-t1', name: 'Logits cực lớn chống tràn Infinity', inputLabel: '[1000, 1001, 1002]', expectedLabel: 'tổng = 1, p[2] ≈ 0.6652', verifyScript: `const p = stableSoftmax([1000, 1001, 1002]); const sum = p.reduce((a,b)=>a+b,0); const ok = !p.some(Number.isNaN) && Math.abs(sum-1)<1e-6 && Math.abs(p[2]-0.66524)<1e-4; return { pass: ok, actual: p.map(x=>+x.toFixed(4)).join(','), expected: '0.0900,0.2447,0.6652' };` },
      { id: 'sm-t2', name: 'Logits cực âm chống underflow 0/0', inputLabel: '[-1000, -1000]', expectedLabel: '[0.5, 0.5]', verifyScript: `const p = stableSoftmax([-1000, -1000]); return { pass: Math.abs(p[0]-0.5)<1e-6 && Math.abs(p[1]-0.5)<1e-6, actual: JSON.stringify(p), expected: '[0.5,0.5]' };` },
    ],
  },
  {
    id: 'ai-cross-entropy-grad',
    number: 52,
    track: 'ai-core',
    topic: 'Neural Math & Stability',
    title: 'Cross-Entropy Loss & Softmax Gradient (`p - y`)',
    subtitle: 'Tính hàm mất mát phân loại & đạo hàm Backprop từ logits bằng Log-Softmax ổn định',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Google DeepMind', 'Meta AI', 'xAI'],
    primaryPattern: 'Fused Log-Softmax + Exact Analytic Gradient `dL/dz = softmax(z) - oneHot(y)`',
    techniques: ['Log-Sum-Exp Formula', 'Avoid `log(0)` Underflow', 'Analytic Gradient Cancellation'],
    timeComplexity: 'O(C)',
    spaceComplexity: 'O(C)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho vector `logits` độ dài `C` và nhãn đúng `targetIdx` (`0 <= targetIdx < C`). Viết hàm `crossEntropyWithGrad(logits, targetIdx)` trả về `{ loss, grad }`:\n- `loss = -log(softmax(logits)[targetIdx])` (tính bằng công thức **Log-Sum-Exp** để tránh `log(0) = -Infinity`!).\n- `grad`: vector đạo hàm `∂L / ∂logits` dài `C` cho lan truyền ngược (Backpropagation)!',
    realContext:
      'Hàm `CrossEntropyLoss` chính là hàm mục tiêu huấn luyện (Next-Token Prediction) của GPT, Claude, Gemini và Llama! Gộp Softmax + Cross-Entropy làm một (`Fused Kernel`) vừa loại bỏ lỗi `log(0)` vừa rút gọn đạo hàm thành đúng 1 phép trừ **`p_i - y_i`**!',
    constraints: ['Phải ổn định với logits lớn như `[500, 0, -500]`'],
    examples: [
      { input: 'logits = [2, 1, 0], targetIdx = 0', output: 'loss ≈ 0.4076, grad ≈ [-0.3348, 0.2447, 0.0900]', explanation: 'Tại lớp đúng `0`: `grad[0] = p[0] - 1` (âm -> Gradient Descent kéo logit lớp đúng TĂNG lên!).' },
    ],
    signals: [
      { trigger: 'Tính `-log(softmax(z))` và đạo hàm theo `z`', meaning: 'Rút gọn đại số: `-log(exp(z_y - m) / sum) = -(z_y - m) + log(sum)` -> KHÔNG BAO GIỜ gọi `log(p)` với `p` bị làm tròn về `0`!', leadsTo: 'Fused Log-Sum-Exp Loss + `grad[i] = probs[i] - (i === targetIdx ? 1 : 0)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Gọi `softmax()` rồi `-Math.log(probs[y])`', approach: 'Tách rời 2 hàm.', timeComplexity: 'O(C)', spaceComplexity: 'O(C)', bottleneckOrWin: 'Khi dự đoán sai nặng (`z_y = -100, max = 100`), `probs[y]` underflow về `0` -> `Math.log(0) = -Infinity` nổ `NaN`!' },
      { stage: 'Bước 2 — Fused Log-Sum-Exp + Analytic `p - y` (Optimal)', approach: 'Dùng `loss = logSumExp - logits[targetIdx]` và `grad = probs` trừ `1` tại `targetIdx`.', timeComplexity: 'O(C)', spaceComplexity: 'O(C)', bottleneckOrWin: 'Chính xác tuyệt đối kể cả khi model dự đoán sai lệch 1000 điểm!', isOptimal: true },
    ],
    starterCode: `function crossEntropyWithGrad(logits, targetIdx) {\n  // Trả về { loss, grad } dùng Log-Sum-Exp & đạo hàm p - y\n  \n}`,
    referenceSolution: `function crossEntropyWithGrad(logits, targetIdx) {
  let maxVal = -Infinity;
  for (const x of logits) if (x > maxVal) maxVal = x;

  let sumExp = 0;
  const exps = new Array(logits.length);
  for (let i = 0; i < logits.length; i++) {
    exps[i] = Math.exp(logits[i] - maxVal);
    sumExp += exps[i];
  }

  const logSumExp = maxVal + Math.log(sumExp);
  const loss = logSumExp - logits[targetIdx];

  const grad = exps.map((e, i) => e / sumExp - (i === targetIdx ? 1 : 0));
  return { loss, grad };
}`,
    xrayAnnotations: [
      {
        id: 'ce-1',
        startLine: 12,
        endLine: 13,
        title: 'Công thức Fused Log-Sum-Exp Tránh `Math.log(0)` Tuyệt đối',
        badge: 'Log-Sum-Exp',
        color: 'cyan',
        mustUnderstand: 'Nhìn sự kỳ diệu của biến đổi đại số: `-log(exp(z_y) / Σ exp(z_i)) = log(Σ exp(z_i)) - z_y = (maxVal + log(Σ exp(z_i - maxVal))) - z_y`. Vì `sumExp >= 1`, `Math.log(sumExp)` LUÔN `>= 0` và hữu hạn — **xóa sổ hoàn toàn nguy cơ `log(0)`**!',
        dryRunTrace: 'Nếu `logits = [500, -500]` và `targetIdx = 1`: `logSumExp = 500`, `loss = 500 - (-500) = 1000` (chính xác thay vì `Infinity`!).',
        whatIsUsed: '`const logSumExp = maxVal + Math.log(sumExp); const loss = logSumExp - logits[targetIdx];`.',
        methodApplied: 'Algebraic Kernel Fusion.',
        whyHere: 'Đó là lý do PyTorch khuyên luôn dùng `nn.CrossEntropyLoss` nhận raw logits thay vì `Softmax` + `NLLLoss` rời rạc!',
        pitfall: 'Tính `Math.log(probs[targetIdx])` sẽ cho `loss = Infinity` khi xác suất lớp đúng `< 1e-324`!',
        localComplexity: 'O(C)',
      },
      {
        id: 'ce-2',
        startLine: 15,
        endLine: 15,
        title: 'Trực giác Vật lý của Đạo hàm `grad = p - y`',
        badge: 'Backprop Gradient',
        color: 'amber',
        mustUnderstand: 'Hãy hiểu dấu của đạo hàm `p_i - y_i` (vì SGD cập nhật `z ← z - lr * grad`):\n- Ở **lớp đúng `y_i = 1`**: `grad = p_i - 1 <= 0` -> trừ số âm làm **tăng** logit lớp đúng (sai càng nhiều `p_i ≈ 0`, lực đẩy càng mạnh `-1`!).\n- Ở **lớp sai `y_i = 0`**: `grad = p_i >= 0` -> trừ số dương làm **giảm** logit lớp sai!\n- Tổng các phần tử `grad` luôn bằng `0` (`Σp - 1 = 0`)!',
        dryRunTrace: 'Nếu model tự tin 100% đúng (`p = [1, 0, 0]`, `y = 0`): `grad = [0, 0, 0]` -> không cập nhật nữa!',
        whatIsUsed: '`e / sumExp - (i === targetIdx ? 1 : 0)`.',
        methodApplied: 'Chain-Rule Cancellation (Jacobian Softmax × Gradient CE).',
        whyHere: 'Tiết kiệm nguyên 1 phép nhân ma trận Jacobian `O(C²)` xuống còn `O(C)`!',
        pitfall: 'Nhầm dấu thành `y - p` sẽ làm Gradient Descent chạy NGƯỢC chiều (làm loss tăng vọt tới vô cực)!',
        localComplexity: 'O(C)',
      },
    ],
    realWorldMappings: [
      { system: 'PyTorch `F.cross_entropy` / Liger Kernel', whereUsed: 'LLM Next-Token Prediction Loss', detail: 'Tính loss + gradient trên 128K vocabulary không cần lưu ma trận float32 khổng lồ ở bộ nhớ GPU.' },
    ],
    followUps: [
      { question: 'Label Smoothing (`ε = 0.1`) thay đổi vector `y` và công thức `grad` thế nào?', direction: 'Thay one-hot `[1, 0, 0]` bằng phân phối mượt `y_smooth = (1 - ε)·oneHot + ε/C` -> công thức đạo hàm đẹp đẽ `grad = p - y_smooth` vẫn giữ nguyên 100%!' },
    ],
    testCases: [
      { id: 'ce-t1', name: 'Loss & Gradient chuẩn', inputLabel: '[2,1,0], target=0', expectedLabel: 'loss≈0.4076, sum(grad)=0', verifyScript: `const {loss, grad} = crossEntropyWithGrad([2,1,0], 0); const gsum = grad.reduce((a,b)=>a+b,0); const ok = Math.abs(loss-0.4076)<1e-3 && Math.abs(gsum)<1e-6 && grad[0]<0 && grad[1]>0; return { pass: ok, actual: JSON.stringify({loss:+loss.toFixed(4), g0:+grad[0].toFixed(4)}), expected: 'loss≈0.4076, g0<0' };` },
      { id: 'ce-t2', name: 'Ổn định số học khi dự đoán sai cực lớn [500, -500]', inputLabel: '[500, -500], target=1', expectedLabel: 'loss === 1000 (không Infinity/NaN)', verifyScript: `const {loss, grad} = crossEntropyWithGrad([500, -500], 1); return { pass: Math.abs(loss-1000)<1e-5 && Math.abs(grad[1]+1)<1e-6, actual: String(loss), expected: '1000' };` },
    ],
  },
  {
    id: 'ai-cosine-similarity',
    number: 53,
    track: 'ai-core',
    topic: 'Embeddings & Vector Math',
    title: 'Cosine Similarity & L2 Normalization',
    subtitle: 'Đo độ tương đồng ngữ nghĩa vector Embedding (chống chia 0 & tăng tốc bằng Pre-Normalization)',
    difficulty: 'Easy',
    companies: ['OpenAI', 'Pinecone', 'Cohere', 'Google'],
    primaryPattern: 'Inner Product on Unit Hypersphere (L2 Normalization)',
    techniques: ['Single-Pass Dot & Norm', 'Zero-Vector Guard', 'Dot Product Equivalence After L2 Norm'],
    timeComplexity: 'O(D)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 12,
    interviewFrequency: 'Rất cao',
    description:
      'Viết 2 hàm cốt lõi cho mọi hệ thống Vector Search / RAG:\n1. `cosineSimilarity(a, b)`: Tính `dot(a, b) / (||a||₂ · ||b||₂)` trong **đúng 1 vòng lặp**, trả `0` nếu một trong hai vector là vector 0 (chống `0/0 = NaN`).\n2. `l2Normalize(v)`: Chuẩn hóa vector về độ dài đơn vị `||v||₂ = 1` (trả vector 0 nếu norm = 0).',
    realContext:
      'Trong Vector Database (FAISS, Pinecone, Qdrant, pgvector), người ta **L2-normalize toàn bộ embedding 1 lần lúc index** để lúc truy vấn triệu vector chỉ cần tính **Dot Product thuần** (nhanh hơn 3× nhờ không phải tính căn bậc 2 và phép chia)!',
    constraints: ['a.length === b.length', 'Xử lý an toàn vector 0 `[0, 0, 0]`'],
    examples: [
      { input: 'a = [1, 2, 3], b = [2, 4, 6]', output: '1.0', explanation: 'Cùng hướng -> Cosine = 1 bất kể độ lớn gấp đôi!' },
    ],
    signals: [
      { trigger: 'So sánh ngữ nghĩa 2 embedding bất kể độ dài văn bản', meaning: 'Quan tâm góc `cos(θ)` giữa 2 vector thay vì khoảng cách Euclid tuyệt đối.', leadsTo: 'Single-pass `dot / (Math.sqrt(normA) * Math.sqrt(normB))` hoặc L2-normalize trước rồi Dot Product' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — 3 vòng lặp riêng (dot, normA, normB)', approach: 'Duyệt mảng 3 lần.', timeComplexity: 'O(3D)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Giảm CPU cache locality với embedding 1536–3072 chiều.' },
      { stage: 'Bước 2 — Single-Pass Accumulation + Zero Guard (Optimal)', approach: 'Gom `dot`, `normA2`, `normB2` trong 1 vòng lặp duy nhất + kiểm tra `denom === 0`.', timeComplexity: 'O(D)', spaceComplexity: 'O(1)', bottleneckOrWin: '1 lượt duyệt duy nhất, an toàn tuyệt đối với zero vector!', isOptimal: true },
    ],
    starterCode: `function cosineSimilarity(a, b) {\n  // Tính trong 1 vòng lặp + chặn chia 0\n  \n}\n\nfunction l2Normalize(v) {\n  \n}`,
    referenceSolution: `function cosineSimilarity(a, b) {
  let dot = 0;
  let normA2 = 0;
  let normB2 = 0;

  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA2 += a[i] * a[i];
    normB2 += b[i] * b[i];
  }

  const denom = Math.sqrt(normA2) * Math.sqrt(normB2);
  return denom === 0 ? 0 : dot / denom;
}

function l2Normalize(v) {
  let norm2 = 0;
  for (let i = 0; i < v.length; i++) norm2 += v[i] * v[i];
  const norm = Math.sqrt(norm2);
  if (norm === 0) return new Array(v.length).fill(0);
  return v.map((x) => x / norm);
}`,
    xrayAnnotations: [
      {
        id: 'cos-1',
        startLine: 6,
        endLine: 13,
        title: 'Gộp 3 Tích lũy trong 1 Vòng lặp & Tại sao `sqrt(A)*sqrt(B)` Tốt hơn `sqrt(A*B)`',
        badge: 'Single-Pass SIMD Ready',
        color: 'cyan',
        mustUnderstand: 'Lưu ý nhỏ nhưng cực tinh tế của kỹ sư ML: viết `Math.sqrt(normA2) * Math.sqrt(normB2)` thay vì `Math.sqrt(normA2 * normB2)` giúp tránh tràn số (overflow) khi `normA2` và `normB2` đều rất lớn (~`1e200`, nhân nhau thành `1e400 = Infinity`)!',
        dryRunTrace: '`[1, 0]` và `[0, 1]` vuông góc -> `dot = 0`, `denom = 1` -> `cosine = 0`.',
        whatIsUsed: 'Single-pass loop + `denom === 0 ? 0 : dot / denom`.',
        methodApplied: 'Cache-Friendly Fused Reduction.',
        whyHere: 'Vòng lặp duy nhất dễ cho trình biên dịch / V8 TurboFan tối ưu hóa vectorization.',
        pitfall: 'Không check `denom === 0` sẽ trả `NaN` làm hỏng hoàn toàn thứ tự `.sort()` trong kết quả RAG!',
        localComplexity: 'O(D) time, O(1) space',
      },
      {
        id: 'cos-2',
        startLine: 16,
        endLine: 22,
        title: 'L2 Normalization Biến Cosine Thành Phép Nhân Vô hướng Thuần',
        badge: 'Unit Hypersphere',
        color: 'emerald',
        mustUnderstand: 'Khi mọi vector đã có độ dài `||u||₂ = 1` và `||v||₂ = 1`, ta có **`cosine(u, v) = u · v`** và **`||u - v||₂² = 2 - 2(u · v)`** — nghĩa là Cosine Similarity, Dot Product và Euclidean Distance cho RA CÙNG 1 THỨ TỰ XẾP HẠNG TOP-K!',
        dryRunTrace: '`l2Normalize([3, 4])` -> norm = 5 -> `[0.6, 0.8]` (độ dài = 1).',
        whatIsUsed: 'Chia từng tọa độ cho `Math.sqrt(Σ v_i²)`.',
        methodApplied: 'Offline Index Pre-Normalization.',
        whyHere: 'Kỹ thuật chuẩn bắt buộc trong mọi hệ thống tìm kiếm vector quy mô lớn.',
        pitfall: 'Quên normalize vector câu hỏi (`query`) lúc tìm kiếm trong khi đã normalize vector tài liệu.',
        localComplexity: 'O(D)',
      },
    ],
    realWorldMappings: [
      { system: 'OpenAI Embeddings (`text-embedding-3`) / FAISS `IndexFlatIP`', whereUsed: 'Unit-Length Embeddings', detail: 'OpenAI trả sẵn embedding đã chuẩn hóa L2=1 để bạn dùng thẳng Inner Product (IP) nhanh tối đa.' },
    ],
    followUps: [
      { question: 'Khi nào Cosine Similarity KHÔNG bằng với Dot Product?', direction: 'Khi độ dài vector mang thông tin quan trọng (ví dụ độ phổ biến của sản phẩm trong Two-Tower RecSys) -> lúc đó không L2-normalize mà dùng trực tiếp MIPS (Maximum Inner Product Search)!' },
    ],
    testCases: [
      { id: 'cos-t1', name: 'Cùng hướng, vuông góc và ngược hướng', inputLabel: '[1,2] vs [2,4], [1,0] vs [0,1], [1,0] vs [-1,0]', expectedLabel: '[1, 0, -1]', verifyScript: `const c1=cosineSimilarity([1,2],[2,4]); const c2=cosineSimilarity([1,0],[0,1]); const c3=cosineSimilarity([1,0],[-1,0]); return { pass: Math.abs(c1-1)<1e-6 && Math.abs(c2)<1e-6 && Math.abs(c3+1)<1e-6, actual: JSON.stringify([+c1.toFixed(3),+c2.toFixed(3),+c3.toFixed(3)]), expected: '[1,0,-1]' };` },
      { id: 'cos-t2', name: 'An toàn với vector 0 & L2 norm = 1', inputLabel: '[0,0] và l2Normalize([3,4])', expectedLabel: '0 và [0.6, 0.8]', verifyScript: `const z=cosineSimilarity([0,0],[1,2]); const n=l2Normalize([3,4]); return { pass: z===0 && Math.abs(n[0]-0.6)<1e-6 && Math.abs(n[1]-0.8)<1e-6, actual: JSON.stringify({z,n}), expected: '{"z":0,"n":[0.6,0.8]}' };` },
    ],
  },
  {
    id: 'ai-linear-regression-gd',
    number: 54,
    track: 'ai-core',
    topic: 'Classical ML Core',
    title: 'Linear Regression via Batch Gradient Descent',
    subtitle: 'Tự viết vòng lặp huấn luyện Hồi quy tuyến tính (MSE Loss & Đạo hàm riêng)',
    difficulty: 'Easy',
    companies: ['Google', 'Meta', 'Uber', 'Shopee'],
    primaryPattern: 'Batch Gradient Descent Optimization Loop',
    techniques: ['MSE Objective', 'Partial Derivatives `dw, db`', 'Simultaneous Parameter Update'],
    timeComplexity: 'O(epochs · N · D)',
    spaceComplexity: 'O(D)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Viết hàm `fitLinearRegression(X, y, { lr, epochs })` tìm trọng số `weights` (độ dài `D`) và `bias` tối thiểu hóa Mean Squared Error `L = (1/N) · Σ (w·x_i + b - y_i)²` bằng **Batch Gradient Descent**.',
    realContext:
      'Vòng lặp `Forward → Loss → Backward Gradients → Parameter Step` chính là bộ khung bất biến của mọi mạng nơ-ron hiện đại (từ Linear Regression cho tới GPT-4)!',
    constraints: ['X là mảng 2D `N × D`, y là mảng `N`', 'Cập nhật `weights` và `bias` ĐỒNG THỜI sau khi tính hết gradient của batch'],
    examples: [
      { input: 'y = 2*x1 + 3*x2 + 1', output: 'weights ≈ [2, 3], bias ≈ 1', explanation: 'Gradient Descent hội tụ trơn tru nhờ hàm MSE lồi toàn cục (convex).' },
    ],
    signals: [
      { trigger: 'Tối ưu tham số liên tục `(w, b)` trên tập dữ liệu lớn (không muốn nghịch đảo ma trận `O(D³)`)', meaning: 'Dùng đạo hàm bậc nhất đi ngược chiều gradient.', leadsTo: 'Tính `err = pred - y` -> `dw = (2/N) Σ err * x`, `db = (2/N) Σ err` -> trừ `lr * grad`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Normal Equation `(XᵀX)⁻¹Xᵀy`', approach: 'Giải nghiệm đóng tuyến tính.', timeComplexity: 'O(D³ + N·D²)', spaceComplexity: 'O(D²)', bottleneckOrWin: 'Không scale được khi số chiều `D` lên tới hàng chục nghìn hoặc dữ liệu streaming.' },
      { stage: 'Bước 2 — Batch Gradient Descent (Optimal)', approach: 'Lặp `epochs` lần: dự đoán, tính sai số `pred - y`, gom đạo hàm `dw, db`, cập nhật đồng thời `w -= lr * dw`.', timeComplexity: 'O(epochs · N · D)', spaceComplexity: 'O(D)', bottleneckOrWin: 'Mở rộng trực tiếp sang Mini-Batch SGD & Deep Learning!', isOptimal: true },
    ],
    starterCode: `function fitLinearRegression(X, y, { lr = 0.05, epochs = 1000 } = {}) {\n  // Trả về { weights, bias }\n  \n}`,
    referenceSolution: `function fitLinearRegression(X, y, { lr = 0.05, epochs = 1000 } = {}) {
  const n = X.length;
  const d = X[0].length;
  const weights = new Array(d).fill(0);
  let bias = 0;

  for (let ep = 0; ep < epochs; ep++) {
    const dw = new Array(d).fill(0);
    let db = 0;

    for (let i = 0; i < n; i++) {
      let pred = bias;
      for (let j = 0; j < d; j++) pred += weights[j] * X[i][j];
      const err = pred - y[i];

      for (let j = 0; j < d; j++) dw[j] += err * X[i][j];
      db += err;
    }

    const scale = 2 / n;
    for (let j = 0; j < d; j++) {
      weights[j] -= lr * scale * dw[j];
    }
    bias -= lr * scale * db;
  }

  return { weights, bias };
}`,
    xrayAnnotations: [
      {
        id: 'lrgd-1',
        startLine: 11,
        endLine: 18,
        title: 'Tích lũy Gradient Toàn Batch TRƯỚC khi Sửa Tham số',
        badge: 'Batch Accumulation',
        color: 'cyan',
        mustUnderstand: 'Đạo hàm của MSE theo `w_j` là `(2/N) · Σ (pred_i - y_i) · x_{i,j}`. Ta PHẢI cộng dồn `dw` và `db` trên hết `N` mẫu rồi mới cập nhật `weights` và `bias` ở cuối epoch — không được sửa `weights` giữa chừng khi đang tính gradient của cùng một batch!',
        dryRunTrace: 'Nếu `pred < y` -> `err` âm -> `dw` âm (với `x > 0`) -> `w -= lr * (số âm)` làm `w` TĂNG lên để đuổi kịp `y`!',
        whatIsUsed: 'Mảng tích lũy `dw`, biến `db` và `err = pred - y[i]`.',
        methodApplied: 'Simultaneous Gradient Accumulation.',
        whyHere: 'Giữ đúng hướng dốc nhất (steepest descent) trên toàn tập dữ liệu.',
        pitfall: 'Nhầm dấu `err = y[i] - pred` rồi vẫn dùng `-=` sẽ làm tham số phân kỳ tới `Infinity`!',
        localComplexity: 'O(N · D) mỗi epoch',
      },
      {
        id: 'lrgd-2',
        startLine: 20,
        endLine: 24,
        title: 'Bước Cập nhật Tham số & Tầm quan trọng của Hệ số `2 / n`',
        badge: 'Gradient Step',
        color: 'emerald',
        mustUnderstand: 'Nhân `scale = 2 / n` (trung bình thay vì tổng) giúp tốc độ học `lr` **độc lập với kích thước tập dữ liệu `N`**! Nếu không chia cho `N`, tăng batch từ 10 lên 10,000 mẫu sẽ làm gradient lớn gấp 1,000 lần và nổ `NaN` ngay lập tức!',
        dryRunTrace: 'Với `lr = 0.05`, sau 1000 epoch trên `y = 2x1 + 3x2 + 1`, `weights` hội tụ về `[2.000, 3.000]`, `bias = 1.000`.',
        whatIsUsed: '`weights[j] -= lr * (2 / n) * dw[j]`.',
        methodApplied: 'Normalized Learning-Rate Step.',
        whyHere: 'Bài học vàng khi tăng Batch Size trong huấn luyện Deep Learning (Linear Scaling Rule).',
        pitfall: 'Quên chia `n` là lỗi hay gặp nhất khi tự code tay Gradient Descent.',
        localComplexity: 'O(D)',
      },
    ],
    realWorldMappings: [
      { system: 'scikit-learn / PyTorch `SGD`', whereUsed: 'Gradient-Based Optimization Core', detail: 'Mọi thuật toán tối ưu mạng sâu đều kế thừa trực tiếp vòng lặp tích lũy và cập nhật này.' },
    ],
    followUps: [
      { question: 'Nếu feature `x1` có giá trị `[0..1]` còn `x2` có giá trị `[0..1,000,000]`, chuyện gì xảy ra với Gradient Descent?', direction: 'Mặt loss bị kéo dẹt thành hình elip cực hẹp -> Gradient Descent bị giật zigzag và không hội tụ nổi! Bắt buộc chuẩn hóa **Z-Score Standardization `(x - mean) / std`** trước khi train!' },
    ],
    testCases: [
      { id: 'lrgd-t1', name: 'Hội tụ đúng y = 2*x1 + 3*x2 + 1', inputLabel: '5 mẫu tuyến tính 2 biến', expectedLabel: 'w≈[2,3], b≈1', verifyScript: `const X=[[0,0],[1,0],[0,1],[1,1],[2,1]]; const y=[1,3,4,6,8]; const {weights,bias}=fitLinearRegression(X,y,{lr:0.1,epochs:1500}); const ok=Math.abs(weights[0]-2)<1e-2 && Math.abs(weights[1]-3)<1e-2 && Math.abs(bias-1)<1e-2; return { pass: ok, actual: JSON.stringify({w:weights.map(v=>+v.toFixed(3)), b:+bias.toFixed(3)}), expected: 'w≈[2,3], b≈1' };` },
    ],
  },
  {
    id: 'ai-logistic-regression',
    number: 55,
    track: 'ai-core',
    topic: 'Classical ML Core',
    title: 'Logistic Regression & Stable Sigmoid',
    subtitle: 'Phân loại nhị phân với hàm Sigmoid chống tràn âm & Binary Cross-Entropy Gradient',
    difficulty: 'Easy',
    companies: ['Meta', 'Google', 'ByteDance', 'Grab'],
    primaryPattern: 'Stable Sigmoid + Binary Cross-Entropy Gradient Descent',
    techniques: ['Branching Stable Sigmoid', 'Log-Loss Gradient `(p - y)·x`', 'Probability Thresholding'],
    timeComplexity: 'O(epochs · N · D)',
    spaceComplexity: 'O(D)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Viết hàm `stableSigmoid(z)` (an toàn cho cả `z = -1000` và `z = +1000`) và `fitLogisticRegression(X, y, { lr, epochs })` trả về `{ weights, bias, predictProba }` cho bài toán phân loại nhị phân `y ∈ {0, 1}`.',
    realContext:
      'Logistic Regression là baseline không thể thiếu trong **CTR Prediction (Quảng cáo Meta/Google)**, chấm điểm tín dụng và lớp phân loại cuối của hệ thống phát hiện gian lận!',
    constraints: ['`stableSigmoid(-1000)` phải trả `0` (KHÔNG được tràn `Math.exp(1000) = Infinity` ở mẫu!)'],
    examples: [
      { input: 'X=[[-2],[-1],[1],[2]], y=[0,0,1,1]', output: 'predictProba([2]) > 0.9, predictProba([-2]) < 0.1', explanation: 'Học đường ranh giới tuyến tính tách hai lớp.' },
    ],
    signals: [
      { trigger: 'Dự đoán xác suất nhị phân `[0, 1]` và tối ưu Binary Cross-Entropy', meaning: 'Hàm kích hoạt Sigmoid + đạo hàm BCE kỳ diệu rút gọn thành đúng **`(p - y) · x`** (giống hệt Linear Regression)!', leadsTo: 'Stable Sigmoid 2 nhánh (`z >= 0` vs `z < 0`) + BCE Gradient' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — `1 / (1 + Math.exp(-z))` ngây thơ', approach: 'Dùng 1 công thức duy nhất.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Khi `z = -1000`, `Math.exp(1000)` tràn `Infinity` (dù JS may mắn ra `1/Infinity = 0`, ở C++/PyTorch/FP16 sẽ cảnh báo Overflow warning hoặc hỏng khi tính kèm log!).' },
      { stage: 'Bước 2 — Branching Stable Sigmoid (Optimal)', approach: 'Khi `z >= 0`: `1 / (1 + exp(-z))`. Khi `z < 0`: nhân tử và mẫu với `exp(z)` thành `exp(z) / (1 + exp(z))` -> số mũ LUÔN `<= 0`!', timeComplexity: 'O(epochs · N · D)', spaceComplexity: 'O(D)', bottleneckOrWin: 'Không bao giờ gọi `exp` trên số dương -> 100% an toàn số học!', isOptimal: true },
    ],
    starterCode: `function stableSigmoid(z) {\n  // Xử lý riêng z >= 0 và z < 0 để số mũ luôn <= 0\n  \n}\n\nfunction fitLogisticRegression(X, y, { lr = 0.1, epochs = 800 } = {}) {\n  // Trả về { weights, bias, predictProba }\n  \n}`,
    referenceSolution: `function stableSigmoid(z) {
  if (z >= 0) {
    return 1 / (1 + Math.exp(-z));
  }
  const ez = Math.exp(z);
  return ez / (1 + ez);
}

function fitLogisticRegression(X, y, { lr = 0.1, epochs = 800 } = {}) {
  const n = X.length;
  const d = X[0].length;
  const weights = new Array(d).fill(0);
  let bias = 0;

  const predictProba = (x) => {
    let z = bias;
    for (let j = 0; j < d; j++) z += weights[j] * x[j];
    return stableSigmoid(z);
  };

  for (let ep = 0; ep < epochs; ep++) {
    const dw = new Array(d).fill(0);
    let db = 0;

    for (let i = 0; i < n; i++) {
      const err = predictProba(X[i]) - y[i];
      for (let j = 0; j < d; j++) dw[j] += err * X[i][j];
      db += err;
    }

    for (let j = 0; j < d; j++) weights[j] -= (lr / n) * dw[j];
    bias -= (lr / n) * db;
  }

  return { weights, bias, predictProba };
}`,
    xrayAnnotations: [
      {
        id: 'lr-1',
        startLine: 1,
        endLine: 7,
        title: 'Chiêu 2 Nhánh Chống Overflow của `stableSigmoid`',
        badge: 'Overflow-Free Sigmoid',
        color: 'cyan',
        mustUnderstand: 'Hãy nhớ quy tắc vàng khi viết hàm mũ: **CHỈ gọi `Math.exp(...)` trên số âm hoặc 0**! Khi `z >= 0`, `-z <= 0` nên `1 / (1 + exp(-z))` an toàn; khi `z < 0`, `z < 0` nên `exp(z) / (1 + exp(z))` an toàn tuyệt đối!',
        dryRunTrace: '`z = -1000` -> `ez = Math.exp(-1000) = 0` -> `0 / (1 + 0) = 0` (zero overflow!).',
        whatIsUsed: 'Phân nhánh `if (z >= 0)` vs `const ez = Math.exp(z); return ez / (1 + ez);`.',
        methodApplied: 'Piecewise Numerical Stabilization.',
        whyHere: 'Câu hỏi kiểm tra nền tảng kỹ sư ML thực thụ ở vòng phỏng vấn.',
        pitfall: 'Dùng MSE Loss thay vì Binary Cross-Entropy cho Logistic Regression sẽ tạo bề mặt **không lồi (non-convex)** và dính **vanishing gradient** khi `p ≈ 0` hoặc `p ≈ 1`!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lr-2',
        startLine: 25,
        endLine: 32,
        title: 'Tại sao Đạo hàm BCE Lại Đẹp Đẽ Thành Đúng `(p - y) · x`?',
        badge: 'BCE Cancellation',
        color: 'emerald',
        mustUnderstand: 'Khi kết hợp Sigmoid `σ(z)` với Binary Cross-Entropy `-[y log p + (1-y) log(1-p)]`, nhân tử đạo hàm Sigmoid `p(1-p)` ở tử số **triệt tiêu chính xác** mẫu số `p(1-p)` của đạo hàm log -> còn lại đúng `err = p - y`! Nhờ vậy khi dự đoán sai hoàn toàn (`p = 0.001, y = 1`), gradient vẫn mạnh mẽ (`-0.999`) chứ không bị tắt nghẽn!',
        dryRunTrace: 'Mẫu `[2], y=1` đang dự đoán `p=0.5` -> `err = -0.5` -> `dw = -1.0` -> tăng trọng số `w` lên!',
        whatIsUsed: '`const err = predictProba(X[i]) - y[i];`.',
        methodApplied: 'Generalized Linear Model (GLM) Canonical Link Gradient.',
        whyHere: 'Cơ sở toán học giải thích vì sao Cross-Entropy thắng tuyệt đối MSE trong bài toán phân loại.',
        pitfall: 'Quên chuẩn hóa `/ n` khi tính trung bình gradient.',
        localComplexity: 'O(N · D) mỗi epoch',
      },
    ],
    realWorldMappings: [
      { system: 'Google Ads / Meta CTR Models', whereUsed: 'Calibrated Probability Layer', detail: 'Đầu ra Sigmoid cho xác suất click đã hiệu chuẩn (well-calibrated probability) dùng trực tiếp tính giá thầu eCPM.' },
    ],
    followUps: [
      { question: 'Thêm L2 Regularization (Ridge / Weight Decay `λ`) vào vòng cập nhật thì viết thêm gì?', direction: 'Chỉ cộng thêm `+ (lambda / n) * weights[j]` vào đạo hàm `dw[j]` — lưu ý **KHÔNG** regularize `bias`!' },
    ],
    testCases: [
      { id: 'logr-t1', name: 'Sigmoid ổn định tại biên cực trị', inputLabel: 'z = -1000, 0, +1000', expectedLabel: '[0, 0.5, 1]', verifyScript: `const a=[stableSigmoid(-1000), stableSigmoid(0), stableSigmoid(1000)]; return { pass: a[0]===0 && a[1]===0.5 && a[2]===1, actual: JSON.stringify(a), expected: '[0,0.5,1]' };` },
      { id: 'logr-t2', name: 'Phân tách chuẩn 2 lớp tuyến tính', inputLabel: 'X=[[-3],[-2],[-1],[1],[2],[3]], y=[0,0,0,1,1,1]', expectedLabel: 'p([3]) > 0.95 & p([-3]) < 0.05', verifyScript: `const m=fitLogisticRegression([[-3],[-2],[-1],[1],[2],[3]],[0,0,0,1,1,1]); const pPos=m.predictProba([3]); const pNeg=m.predictProba([-3]); return { pass: pPos>0.95 && pNeg<0.05, actual: JSON.stringify({pPos:+pPos.toFixed(3),pNeg:+pNeg.toFixed(3)}), expected: 'pPos>0.95, pNeg<0.05' };` },
    ],
  },
  {
    id: 'ai-kmeans-clustering',
    number: 56,
    track: 'ai-core',
    topic: 'Classical ML Core',
    title: 'K-Means Clustering (Lloyd’s Algorithm)',
    subtitle: 'Phân cụm không giám sát 2 pha Assignment ↔ Centroid Update + Chống cụm rỗng',
    difficulty: 'Medium',
    companies: ['Google', 'Amazon', 'Uber', 'Pinecone'],
    primaryPattern: 'Expectation-Maximization (Assign → Recompute Centroids → Early Stop)',
    techniques: ['Squared Euclidean Distance (No `sqrt`)', 'Empty-Cluster Guard', 'Convergence Early Exit'],
    timeComplexity: 'O(iters · N · K · D)',
    spaceComplexity: 'O(N + K·D)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Cài đặt thuật toán `kMeans(points, k, maxIters = 100)` phân chia mảng `N` điểm `D`-chiều thành `k` cụm (khởi tạo deterministic lấy `k` điểm đầu tiên làm tâm ban đầu để dễ kiểm chứng). Trả về `{ centroids, assignments }`.',
    realContext:
      'K-Means không chỉ để phân khúc khách hàng mà còn là lõi của **IVF (Inverted File Index)** và **Product Quantization (PQ)** bên trong FAISS/Pinecone giúp tìm kiếm hàng tỷ vector embedding trong vài millisecond!',
    constraints: ['Không tính `Math.sqrt` khi chỉ cần so sánh khoảng cách gần nhất', 'Dừng sớm khi `assignments` không còn thay đổi', 'Không chia cho 0 nếu xuất hiện cụm rỗng!'],
    examples: [
      { input: 'points = [[0,0],[0,1],[10,10],[10,11]], k = 2', output: '2 cụm rõ ràng tại tâm ~[0, 0.5] và [10, 10.5]', explanation: 'Hội tụ chỉ sau 1–2 vòng lặp.' },
    ],
    signals: [
      { trigger: 'Phân nhóm vector không nhãn thành K cụm tối thiểu hóa tổng bình phương khoảng cách tới tâm', meaning: 'Lặp xen kẽ 2 bước: (E-step) gán mỗi điểm vào tâm gần nhất; (M-step) dời mỗi tâm về trung bình cộng của cụm!', leadsTo: 'Lloyd’s Algorithm + Early Convergence Check + Empty Cluster Protection' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng Euclidean có `Math.sqrt` và chạy hết `maxIters`', approach: 'Tính căn bậc 2 liên tục và không kiểm tra hội tụ.', timeComplexity: 'Chậm hơn ~2x', spaceComplexity: 'O(N)', bottleneckOrWin: 'Lãng phí phép `sqrt` vì hàm căn bậc 2 đồng biến -> so bình phương khoảng cách cho ra đúng cùng 1 kết quả!' },
      { stage: 'Bước 2 — Squared Distance + Early Stop + Empty-Cluster Guard (Optimal)', approach: 'So sánh bình phương khoảng cách, kiểm tra cờ `changed` để thoát sớm, giữ nguyên tâm cũ nếu cụm có `count === 0`.', timeComplexity: 'O(iters · N · K · D)', spaceComplexity: 'O(N + K·D)', bottleneckOrWin: 'Chuẩn production, không bao giờ nổ `0/0 = NaN`!', isOptimal: true },
    ],
    starterCode: `function kMeans(points, k, maxIters = 100) {\n  // Trả về { centroids, assignments }\n  \n}`,
    referenceSolution: `function kMeans(points, k, maxIters = 100) {
  const n = points.length;
  const d = points[0].length;
  let centroids = points.slice(0, k).map((p) => [...p]);
  const assignments = new Int32Array(n).fill(-1);

  const sqDist = (a, b) => {
    let s = 0;
    for (let j = 0; j < d; j++) {
      const diff = a[j] - b[j];
      s += diff * diff;
    }
    return s;
  };

  for (let iter = 0; iter < maxIters; iter++) {
    let changed = false;

    for (let i = 0; i < n; i++) {
      let bestC = 0;
      let bestD = Infinity;
      for (let c = 0; c < k; c++) {
        const dist = sqDist(points[i], centroids[c]);
        if (dist < bestD) {
          bestD = dist;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }

    if (!changed) break;

    const sums = Array.from({ length: k }, () => new Array(d).fill(0));
    const counts = new Int32Array(k);
    for (let i = 0; i < n; i++) {
      const c = assignments[i];
      counts[c]++;
      for (let j = 0; j < d; j++) sums[c][j] += points[i][j];
    }

    centroids = centroids.map((oldC, c) =>
      counts[c] === 0 ? oldC : sums[c].map((v) => v / counts[c])
    );
  }

  return { centroids, assignments: Array.from(assignments) };
}`,
    xrayAnnotations: [
      {
        id: 'km-1',
        startLine: 7,
        endLine: 14,
        title: 'Bỏ `Math.sqrt`: So sánh Bình phương Khoảng cách (`sqDist`)',
        badge: 'Zero-Sqrt Optimization',
        color: 'cyan',
        mustUnderstand: 'Vì `a < b ⇔ a² < b²` với mọi khoảng cách `>= 0`, ta KHÔNG BAO GIỜ cần gọi `Math.sqrt` khi tìm cụm gần nhất (cả trong K-Means lẫn KNN)!',
        dryRunTrace: '`sqDist([0,0], [3,4]) = 25` so với `sqDist([0,0], [10,10]) = 200`.',
        whatIsUsed: 'Hàm `sqDist` tính tổng bình phương hiệu từng chiều.',
        methodApplied: 'Monotonic Metric Substitution.',
        whyHere: 'Tiết kiệm hàng triệu phép tính căn bậc 2 đắt đỏ.',
        pitfall: 'Dùng `Math.pow(diff, 2)` chậm hơn `diff * diff` nhiều lần trong vòng lặp nóng.',
        localComplexity: 'O(D)',
      },
      {
        id: 'km-2',
        startLine: 35,
        endLine: 47,
        title: 'Hội tụ Sớm (`if (!changed) break`) & Chống Cụm Rỗng (`counts[c] === 0`)',
        badge: 'Convergence + Empty Guard',
        color: 'amber',
        mustUnderstand: 'Hai chi tiết phân biệt code học thuật với code production:\n1. **Early Convergence**: Nếu không điểm nào đổi cụm trong vòng lặp này thì tâm mới sẽ y hệt tâm cũ -> dừng ngay!\n2. **Empty Cluster Guard**: Nếu 1 cụm không có điểm nào thuộc về (`counts[c] === 0`), chia `sums[c] / 0` sẽ tạo `NaN` lan ra phá hỏng toàn bộ thuật toán -> giữ nguyên `oldC` (hoặc chọn lại điểm xa nhất)!',
        dryRunTrace: 'Cụm 0 gồm `[0,0], [0,1]` -> `sums[0]=[0,1], counts[0]=2` -> tâm mới `[0, 0.5]`.',
        whatIsUsed: 'Cờ `changed` và nhánh `counts[c] === 0 ? oldC : ...`.',
        methodApplied: 'Safe M-Step Centroid Re-estimation.',
        whyHere: 'Đảm bảo ổn định tuyệt đối kể cả với dữ liệu lệch hoặc `k` lớn.',
        pitfall: 'Khởi tạo `centroids` ngẫu nhiên xấu dễ rơi vào cực tiểu cục bộ -> thực tế luôn dùng **K-Means++** (chọn tâm tiếp theo theo xác suất tỷ lệ bình phương khoảng cách `D(x)²`)!',
        localComplexity: 'O(N·D)',
      },
    ],
    realWorldMappings: [
      { system: 'FAISS `IndexIVFFlat` / ScaNN', whereUsed: 'Voronoi Cell Partitioning', detail: 'Dùng K-Means chia 1 tỷ vector thành `K = 4096` ô Voronoi; lúc truy vấn chỉ tìm trong `nprobe = 16` ô gần nhất!' },
    ],
    followUps: [
      { question: 'K-Means++ cải thiện điểm yếu gì của K-Means tiêu chuẩn?', direction: 'Chọn tâm khởi tạo dàn trải xa nhau (xác suất tỷ lệ `D(x)²`) giúp tránh cực tiểu cục bộ và đảm bảo hội tụ nhanh hơn hẳn!' },
    ],
    testCases: [
      { id: 'km-t1', name: 'Phân tách chính xác 2 cụm xa nhau', inputLabel: '[[0,0],[0,2],[10,10],[10,12]], k=2', expectedLabel: '2 điểm đầu chung cụm, 2 điểm sau chung cụm', verifyScript: `const pts=[[0,0],[10,10],[0,2],[10,12]]; const {assignments}=kMeans(pts,2); const ok = assignments[0]===assignments[2] && assignments[1]===assignments[3] && assignments[0]!==assignments[1]; return { pass: ok, actual: JSON.stringify(assignments), expected: '[0,1,0,1]' };` },
    ],
  },
  {
    id: 'ai-knn-classifier',
    number: 57,
    track: 'ai-core',
    topic: 'Classical ML Core',
    title: 'K-Nearest Neighbors (KNN) Classifier',
    subtitle: 'Phân loại phi tham số bằng Khoảng cách Euclid + Biểu quyết Top-K có phá thế hòa',
    difficulty: 'Easy',
    companies: ['Amazon', 'Meta', 'Pinterest', 'Grab'],
    primaryPattern: 'Lazy Non-Parametric Instance Retrieval + Majority Vote',
    techniques: ['Squared Euclidean Distance', 'Top-K Neighbor Selection', 'Distance-Weighted Tie Breaking'],
    timeComplexity: 'O(N·D + N log N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 15,
    interviewFrequency: 'Cao',
    description:
      'Viết hàm `knnPredict(trainX, trainY, query, k)` tìm `k` láng giềng gần `query` nhất và trả về nhãn chiếm đa số. Nếu có 2 nhãn bằng phiếu bầu (tie), ưu tiên nhãn có **láng giềng gần nhất** (hoặc tổng nghịch đảo khoảng cách lớn hơn).',
    realContext:
      'KNN là nền tảng trực tiếp của **Approximate Nearest Neighbors (ANN / HNSW)** trong tìm kiếm vector, gợi ý nội dung và Few-Shot Example Selection cho LLM Prompting!',
    constraints: ['1 <= k <= trainX.length', 'Xử lý phá thế hòa khi 2 lớp bằng số phiếu'],
    examples: [
      { input: 'trainX=[[0,0],[1,1],[10,10]], trainY=["A","A","B"], query=[0.5,0.5], k=2', output: '"A"', explanation: 'Cả 2 điểm gần nhất đều có nhãn A.' },
    ],
    signals: [
      { trigger: 'Dự đoán dựa trên `K` điểm tương đồng nhất trong tập dữ liệu có sẵn', meaning: 'Không có pha huấn luyện tham số (Lazy Learner) -> tính khoảng cách tới tập mẫu, chọn Top-K rồi bỏ phiếu.', leadsTo: 'Squared Distance + Sort/Heap Top-K + Frequency Map Vote' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Đếm phiếu đơn giản', approach: 'Sort theo khoảng cách, đếm tần suất trong `k` điểm đầu.', timeComplexity: 'O(N·D + N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Nếu sort rồi đếm từ điểm gần nhất đến xa nhất, nhãn nào đạt số phiếu cao nhất trước tự nhiên thắng tie-break nhờ gần hơn!' },
      { stage: 'Bước 2 — Top-K + Weighted / Nearest Tie-Break (Optimal)', approach: 'Sắp tăng theo bình phương khoảng cách, duyệt `k` láng giềng đầu đếm phiếu và giữ nhãn có số phiếu cao nhất (hòa thì lấy tổng khoảng cách nhỏ hơn).', timeComplexity: 'O(N·D + N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Rõ ràng, dễ nâng cấp lên Max-Heap O(N log K) hoặc HNSW O(log N)!', isOptimal: true },
    ],
    starterCode: `function knnPredict(trainX, trainY, query, k) {\n  // Tính bình phương khoảng cách -> lấy Top-K -> bỏ phiếu đa số\n  \n}`,
    referenceSolution: `function knnPredict(trainX, trainY, query, k) {
  const scored = trainX.map((pt, idx) => {
    let d2 = 0;
    for (let j = 0; j < query.length; j++) {
      const diff = pt[j] - query[j];
      d2 += diff * diff;
    }
    return { dist: d2, label: trainY[idx] };
  });

  scored.sort((a, b) => a.dist - b.dist);
  const topK = scored.slice(0, k);

  const votes = new Map();
  let bestLabel = topK[0].label;
  let bestVotes = 0;

  for (const item of topK) {
    const nextCount = (votes.get(item.label) ?? 0) + 1;
    votes.set(item.label, nextCount);
    if (nextCount > bestVotes) {
      bestVotes = nextCount;
      bestLabel = item.label;
    }
  }

  return bestLabel;
}`,
    xrayAnnotations: [
      {
        id: 'knn-1',
        startLine: 2,
        endLine: 12,
        title: 'Chi phí Inference O(N·D) & Lý do Ra đời của ANN / HNSW',
        badge: 'Exact Brute-Force KNN',
        color: 'cyan',
        mustUnderstand: 'Hãy nắm bản chất trade-off của KNN: **Train = O(1)** (chỉ lưu dữ liệu), nhưng **Predict = O(N·D)**! Khi `N = 100 triệu` vector 1536 chiều, quét tuyến tính mất nhiều giây -> đó là lý do thực tế ta phải dùng **HNSW (Hierarchical Navigable Small World)** hoặc **IVF-PQ** để tìm gần đúng (ANN) trong `< 10ms`!',
        dryRunTrace: 'Với `query=[0.5, 0.5]`, `scored` xếp `[0,0]` (d2=0.5), `[1,1]` (d2=0.5) đứng đầu trước `[10,10]` (d2=180.5).',
        whatIsUsed: 'Map khoảng cách bình phương + `.sort((a, b) => a.dist - b.dist)`.',
        methodApplied: 'Exact Nearest-Neighbor Ranking.',
        whyHere: 'Khi `K << N`, có thể thay `.sort()` O(N log N) bằng **Max-Heap kích thước K** để đạt O(N log K)!',
        pitfall: 'Quên chuẩn hóa thang đo (Feature Scaling): nếu 1 cột tính bằng tiền (triệu) còn cột kia tính bằng tuổi (chục), khoảng cách Euclid sẽ bị cột tiền chi phối 100%!',
        localComplexity: 'O(N·D + N log N)',
      },
      {
        id: 'knn-2',
        startLine: 14,
        endLine: 27,
        title: 'Phá Thế Hòa Tự nhiên Bằng Thứ tự Khoảng cách',
        badge: 'Tie-Breaking Vote',
        color: 'emerald',
        mustUnderstand: 'Vì `topK` đã được sắp tăng dần theo khoảng cách và ta dùng dấu **`>`** nghiêm ngặt (`nextCount > bestVotes`), khi 2 nhãn có cùng số phiếu tối đa, nhãn nào **chạm số phiếu đó sớm hơn** (tức các láng giềng nằm gần `query` hơn) sẽ tự động thắng cuộc!',
        dryRunTrace: '`topK = [{dist:1, A}, {dist:5, B}]`: `A` đạt 1 phiếu trước -> `bestLabel = A` thắng `B`!',
        whatIsUsed: '`Map<label, count>` + `if (nextCount > bestVotes)`.',
        methodApplied: 'Order-Preserving Majority Voting.',
        whyHere: 'Không bao giờ trả kết quả ngẫu nhiên khi `k` chẵn.',
        pitfall: 'Cũng vì lý do curse of dimensionality, ở không gian >100 chiều khoảng cách Euclid trở nên gần bằng nhau -> ưu tiên Cosine Similarity cho text embeddings!',
        localComplexity: 'O(K)',
      },
    ],
    realWorldMappings: [
      { system: 'Dynamic Few-Shot Prompting (LangSmith / DSPy)', whereUsed: 'Nearest-Example Retrieval', detail: 'Chọn K ví dụ mẫu giống câu hỏi người dùng nhất để nhét vào prompt tăng độ chính xác LLM.' },
    ],
    followUps: [
      { question: 'Lời nguyền số chiều (Curse of Dimensionality) ảnh hưởng đến KNN thế nào?', direction: 'Khi số chiều D cực lớn, khoảng cách giữa điểm gần nhất và xa nhất tiến gần nhau -> cần giảm chiều (PCA) hoặc học không gian embedding nén + dùng Cosine Similarity!' },
    ],
    testCases: [
      { id: 'knn-t1', name: 'Biểu quyết đa số chuẩn', inputLabel: 'k=3 gần cụm A', expectedLabel: '"A"', verifyScript: `const a=knnPredict([[0,0],[1,0],[0,1],[10,10],[11,10]],['A','A','A','B','B'],[0.2,0.3],3); return { pass: a==='A', actual: a, expected: 'A' };` },
      { id: 'knn-t2', name: 'Phá thế hòa k=2 ưu tiên điểm gần hơn', inputLabel: 'k=2 hòa 1-1', expectedLabel: '"near"', verifyScript: `const a=knnPredict([[0,0],[5,5]],['near','far'],[1,0],2); return { pass: a==='near', actual: a, expected: 'near' };` },
    ],
  },
  {
    id: 'ai-layer-norm',
    number: 58,
    track: 'ai-core',
    topic: 'Transformers & LLM Internals',
    title: 'Layer Normalization (`LayerNorm`)',
    subtitle: 'Tự code tầng chuẩn hóa cốt lõi của mọi Transformer (Tại sao LLM dùng LayerNorm thay BatchNorm?)',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Anthropic', 'Google DeepMind', 'Meta AI'],
    primaryPattern: 'Per-Token Feature Normalization + Learnable Affine Transform (`γ·x̂ + β`)',
    techniques: ['Row-Wise Mean & Variance', 'Epsilon `1e-5` Stability', 'Learnable Scale `gamma` & Shift `beta`'],
    timeComplexity: 'O(T · D)',
    spaceComplexity: 'O(T · D)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cài đặt `layerNorm(matrix, gamma, beta, eps = 1e-5)` chuẩn hóa từng hàng (mỗi hàng là vector biểu diễn `D` chiều của 1 token) theo công thức:\n`y_j = gamma[j] * (x_j - mean) / sqrt(variance + eps) + beta[j]`.\n\n**Câu hỏi phỏng vấn kinh điển**: Tại sao Transformer (GPT/BERT/Llama) dùng **LayerNorm / RMSNorm** chứ KHÔNG dùng **BatchNorm** như CNN?',
    realContext:
      'LayerNorm (và phiên bản gọn hơn **RMSNorm** trong Llama/Gemma/Qwen) xuất hiện 2 lần trong MỖI block Transformer để giữ phương sai kích hoạt ổn định xuyên suốt 80–120 tầng mạng!',
    constraints: ['Chuẩn hóa độc lập trên từng hàng (trục cuối `D`), KHÔNG tính trung bình dọc theo các hàng khác nhau'],
    examples: [
      { input: 'x = [[1, 2, 3]], gamma = [1, 1, 1], beta = [0, 0, 0]', output: '[[-1.2247, 0, 1.2247]]', explanation: 'mean=2, var=2/3 -> chuẩn hóa về trung bình 0, phương sai 1.' },
    ],
    signals: [
      { trigger: 'Chuẩn hóa vector biểu diễn của từng token trong chuỗi có độ dài biến thiên (`seq_len` khác nhau)', meaning: 'BatchNorm phụ thuộc kích thước batch và chiều dài chuỗi -> bất khả thi lúc sinh từng token (batch_size = 1)! LayerNorm tính hoàn toàn độc lập trên từng token!', leadsTo: 'Tính `mean` & `var` theo trục feature `D` của từng hàng -> nhân `gamma` cộng `beta`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Nhầm trục chuẩn hóa sang cột (BatchNorm)', approach: 'Tính trung bình giữa các token/mẫu khác nhau.', timeComplexity: 'O(T·D)', spaceComplexity: 'O(T·D)', bottleneckOrWin: 'Sai bản chất! Lúc inference từng token một không có batch để tính thống kê.' },
      { stage: 'Bước 2 — Row-wise LayerNorm + `eps` + Affine `γ, β` (Optimal)', approach: 'Với từng hàng: tính `mean`, tính `var`, chia `Math.sqrt(var + eps)`, nhân `gamma[j]` cộng `beta[j]`.', timeComplexity: 'O(T·D)', spaceComplexity: 'O(T·D)', bottleneckOrWin: 'Độc lập hoàn toàn với batch size & chiều dài câu!', isOptimal: true },
    ],
    starterCode: `function layerNorm(matrix, gamma, beta, eps = 1e-5) {\n  // Chuẩn hóa từng hàng theo trục feature D rồi áp dụng gamma * norm + beta\n  \n}`,
    referenceSolution: `function layerNorm(matrix, gamma, beta, eps = 1e-5) {
  return matrix.map((row) => {
    const d = row.length;
    let sum = 0;
    for (let j = 0; j < d; j++) sum += row[j];
    const mean = sum / d;

    let varSum = 0;
    for (let j = 0; j < d; j++) {
      const diff = row[j] - mean;
      varSum += diff * diff;
    }
    const invStd = 1 / Math.sqrt(varSum / d + eps);

    const out = new Array(d);
    for (let j = 0; j < d; j++) {
      out[j] = gamma[j] * ((row[j] - mean) * invStd) + beta[j];
    }
    return out;
  });
}`,
    xrayAnnotations: [
      {
        id: 'ln-1',
        startLine: 2,
        endLine: 13,
        title: 'Chuẩn hóa Theo Hàng (Per-Token) & `invStd = 1 / Math.sqrt(var + eps)`',
        badge: 'Per-Token Stats',
        color: 'cyan',
        mustUnderstand: 'Phải nhớ 2 lý do cốt lõi Transformer dùng LayerNorm:\n1. Chuỗi văn bản có độ dài khác nhau + lúc sinh token (decoding) `batch = 1` -> LayerNorm không cần `running_mean` của batch.\n2. Nhân với `invStd = 1 / Math.sqrt(var + eps)` thay vì chia `sqrt` bên trong vòng lặp giúp tính căn bậc 2 & phép chia đúng **1 lần/hàng** (tối ưu cực mạnh trên GPU)!',
        dryRunTrace: 'Hàng `[1, 2, 3]`: `mean = 2`, `var = ((1)²+0+(1)²)/3 = 0.6667`, `invStd ≈ 1.2247`.',
        whatIsUsed: 'Tính `mean`, `varSum / d` (population variance, KHÔNG chia `d - 1`), và `eps = 1e-5` chống chia 0 khi cả hàng bằng nhau `[5, 5, 5]`.',
        methodApplied: 'Feature-Axis Normalization.',
        whyHere: 'Giữ tín hiệu không bị bùng nổ hay triệt tiêu qua 100 tầng Residual.',
        pitfall: 'Chia cho `d - 1` (sample variance) thay vì `d` sẽ lệch kết quả so với `torch.nn.LayerNorm`!',
        localComplexity: 'O(D) mỗi token',
      },
      {
        id: 'ln-2',
        startLine: 15,
        endLine: 19,
        title: 'Tại sao Cần `gamma` và `beta` Sau Khi Đã Chuẩn hóa?',
        badge: 'Affine Expressivity',
        color: 'amber',
        mustUnderstand: 'Nếu chỉ ép mọi token về `mean = 0, std = 1`, ta đã phá mất khả năng biểu diễn tự nhiên của mạng (ví dụ làm mất vùng phi tuyến của GeLU/SwiGLU). Hai tham số học được `gamma` (scale) và `beta` (shift) cho phép mạng **tự khôi phục lại phân phối tối ưu** nếu cần!',
        dryRunTrace: 'Khởi tạo chuẩn: `gamma = [1, 1, ...]`, `beta = [0, 0, ...]` -> ban đầu là chuẩn hóa thuần rồi tự học trong lúc train.',
        whatIsUsed: '`gamma[j] * ((row[j] - mean) * invStd) + beta[j]`.',
        methodApplied: 'Learnable Affine Recovery.',
        whyHere: 'Llama / Mistral / Gemma dùng **RMSNorm**: bỏ luôn bước trừ `mean` và bỏ `beta`, chỉ chia cho `sqrt(mean(x²) + eps)` rồi nhân `gamma` — nhanh hơn ~15–20% mà chất lượng tương đương!',
        pitfall: 'Quên nhân `gamma` và cộng `beta` khiến mô hình bị mất năng lực biểu đạt.',
        localComplexity: 'O(D)',
      },
    ],
    realWorldMappings: [
      { system: 'Llama-3 / Gemma / DeepSeek', whereUsed: 'Pre-Norm RMSNorm Architecture', detail: 'Đặt Norm TRƯỚC Attention & FFN (Pre-LN) giúp huấn luyện mô hình 70B+ ổn định không cần warmup dài.' },
    ],
    followUps: [
      { question: 'Pre-LN (Norm trước Attention) khác gì Post-LN (bài báo gốc 2017)?', direction: 'Pre-LN giữ một **đường cao tốc Gradient sạch (clean residual highway)** đi thẳng từ tầng cuối về tầng đầu mà không bị biến dạng qua LayerNorm -> hội tụ ổn định hơn rất nhiều cho LLM siêu sâu!' },
    ],
    testCases: [
      { id: 'ln-t1', name: 'Chuẩn hóa chuẩn với gamma=1, beta=0', inputLabel: '[[1,2,3],[10,10,10]]', expectedLabel: 'hàng 1 mean=0 std=1; hàng 2 không NaN (=0)', verifyScript: `const out=layerNorm([[1,2,3],[10,10,10]],[1,1,1],[0,0,0]); const ok=Math.abs(out[0][0]+1.2247)<1e-3 && Math.abs(out[0][1])<1e-5 && Math.abs(out[0][2]-1.2247)<1e-3 && out[1].every(v=>Math.abs(v)<1e-5); return { pass: ok, actual: JSON.stringify(out.map(r=>r.map(x=>+x.toFixed(4)))), expected: '[[-1.2247,0,1.2247],[0,0,0]]' };` },
      { id: 'ln-t2', name: 'Áp dụng Affine gamma & beta', inputLabel: 'gamma=[2,2], beta=[1,5]', expectedLabel: '[[-1, 7]]', verifyScript: `const out=layerNorm([[0,2]],[2,2],[1,5],0); const ok=Math.abs(out[0][0]-(-1))<1e-5 && Math.abs(out[0][1]-7)<1e-5; return { pass: ok, actual: JSON.stringify(out), expected: '[[-1,7]]' };` },
    ],
  },
  {
    id: 'ai-scaled-dot-product-attention',
    number: 59,
    track: 'ai-core',
    topic: 'Transformers & LLM Internals',
    title: 'Scaled Dot-Product Attention (`QKᵀ / √d_k`)',
    subtitle: 'Tự code trái tim của Transformer: Attention(Q, K, V) = softmax(QKᵀ / √d_k) · V',
    difficulty: 'Hard',
    companies: ['OpenAI', 'Anthropic', 'Google DeepMind', 'Meta AI'],
    primaryPattern: 'Scaled Dot-Product Attention (Query-Key Matching → Value Weighted Sum)',
    techniques: ['Pairwise Dot Score `Q·Kᵀ`', 'Variance Scaling `1 / √d_k`', 'Row-Wise Stable Softmax', 'Weighted Aggregation `Weights · V`'],
    timeComplexity: 'O(T² · d_k + T² · d_v)',
    spaceComplexity: 'O(T²)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Câu hỏi phỏng vấn AI Engineer quan trọng bậc nhất! Không dùng PyTorch/NumPy, hãy tự viết hàm `scaledDotProductAttention(Q, K, V)`:\n- `Q`: ma trận `T_q × d_k`\n- `K`: ma trận `T_k × d_k`\n- `V`: ma trận `T_k × d_v`\nTrả về `{ output, weights }` trong đó `weights` là ma trận trọng số attention `T_q × T_k` và `output = weights · V` (`T_q × d_v`).',
    realContext:
      'Toàn bộ cuộc cách mạng LLM hiện đại (GPT, Claude, Gemini) đều chạy trên đúng công thức 1 dòng này (`Attention Is All You Need`, 2017) — và hiểu độ phức tạp **O(T²)** của nó giải thích vì sao ngữ cảnh dài (1M token) là bài toán sống còn!',
    constraints: ['Phải chia cho `Math.sqrt(d_k)` trước khi Softmax', 'Dùng Stable Softmax trên từng hàng'],
    examples: [
      { input: 'Q=[[1,0]], K=[[1,0],[0,1]], V=[[10,20],[30,40]]', output: 'weights≈[[0.6698, 0.3302]], output≈[[16.6, 26.6]]', explanation: 'Query [1,0] khớp Key 0 cao hơn Key 1 nên kéo output về gần Value 0 [10,20].' },
    ],
    signals: [
      { trigger: 'Mỗi token cần "hỏi" (Query) mọi token khác (Key) xem ai liên quan nhất rồi trộn thông tin (Value)', meaning: 'Cơ chế từ điển mềm (Soft Dictionary Lookup): `weight_ij = softmax(q_i · k_j / √d_k)` rồi `out_i = Σ weight_ij · v_j`!', leadsTo: '3 bước: (1) `scores = QKᵀ / √d_k` -> (2) Row Stable Softmax -> (3) `weights · V`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Không chia `√d_k` (Lỗi Vanishing Gradient!)', approach: 'Chỉ tính `softmax(Q·Kᵀ)`.', timeComplexity: 'O(T²·d)', spaceComplexity: 'O(T²)', bottleneckOrWin: 'Khi `d_k = 128`, tích vô hướng có phương sai = `128` -> giá trị cực lớn đẩy Softmax vào vùng bão hòa `[1, 0, 0]` nơi đạo hàm gần bằng `0`!' },
      { stage: 'Bước 2 — Scaled Dot-Product Attention Chuẩn (Optimal)', approach: 'Chia `1 / Math.sqrt(d_k)` để đưa phương sai tích vô hướng về đúng `1`, sau đó Stable Softmax theo hàng rồi nhân `V`.', timeComplexity: 'O(T² · d)', spaceComplexity: 'O(T²)', bottleneckOrWin: 'Gradient chảy mượt mà ở mọi kích thước head `d_k`!', isOptimal: true },
    ],
    starterCode: `function scaledDotProductAttention(Q, K, V) {\n  // Bước 1: scores = (Q * K^T) / sqrt(d_k)\n  // Bước 2: weights = row-wise stable softmax(scores)\n  // Bước 3: output = weights * V\n  \n}`,
    referenceSolution: `function scaledDotProductAttention(Q, K, V) {
  const tq = Q.length;
  const tk = K.length;
  const dk = Q[0].length;
  const dv = V[0].length;
  const scale = 1 / Math.sqrt(dk);

  const weights = Array.from({ length: tq }, () => new Array(tk));

  for (let i = 0; i < tq; i++) {
    const scores = new Array(tk);
    let maxS = -Infinity;
    for (let j = 0; j < tk; j++) {
      let dot = 0;
      for (let d = 0; d < dk; d++) dot += Q[i][d] * K[j][d];
      const s = dot * scale;
      scores[j] = s;
      if (s > maxS) maxS = s;
    }

    let sumExp = 0;
    for (let j = 0; j < tk; j++) {
      scores[j] = Math.exp(scores[j] - maxS);
      sumExp += scores[j];
    }
    for (let j = 0; j < tk; j++) {
      weights[i][j] = scores[j] / sumExp;
    }
  }

  const output = Array.from({ length: tq }, () => new Array(dv).fill(0));
  for (let i = 0; i < tq; i++) {
    for (let j = 0; j < tk; j++) {
      const w = weights[i][j];
      for (let d = 0; d < dv; d++) {
        output[i][d] += w * V[j][d];
      }
    }
  }

  return { output, weights };
}`,
    xrayAnnotations: [
      {
        id: 'att-1',
        startLine: 6,
        endLine: 19,
        title: 'Tại sao BẮT BUỘC Chia `Math.sqrt(d_k)`? (Chứng minh Phương sai!)',
        badge: '1/√d_k Scaling Proof',
        color: 'amber',
        mustUnderstand: 'Câu hỏi phỏng vấn đảm bảo 100% sẽ bị hỏi! Giả sử mỗi phần tử của `q` và `k` có trung bình `0`, phương sai `1`. Khi đó `q · k = Σ_{i=1}^{d_k} q_i·k_i` có **phương sai bằng đúng `d_k`** (độ lệch chuẩn = `√d_k`)! Nếu không chia cho `√d_k`, tích vô hướng phình to làm Softmax biến thành One-Hot cứng -> **đạo hàm bằng 0 (Vanishing Gradient)** và mạng không thể học!',
        dryRunTrace: 'Với `d_k = 2`, `scale = 1 / 1.4142 ≈ 0.7071`. `Q=[1,0] · K_0=[1,0] = 1 -> 0.7071`.',
        whatIsUsed: '`const scale = 1 / Math.sqrt(dk)` và tích vô hướng `Q[i] · K[j]`.',
        methodApplied: 'Variance-Preserving Attention Scaling.',
        whyHere: 'Đưa phương sai của `scores` về chuẩn `1.0` trước khi vào Softmax.',
        pitfall: 'Nhân nhầm `Q` với `K` không chuyển vị hoặc quên `Math.sqrt(dk)`!',
        localComplexity: 'O(T_q · T_k · d_k)',
      },
      {
        id: 'att-2',
        startLine: 21,
        endLine: 28,
        title: 'Row-Wise Stable Softmax: Mỗi Token Phân bổ Đúng 100% Sự Chú ý',
        badge: 'Attention Distribution',
        color: 'cyan',
        mustUnderstand: 'Mỗi hàng `i` của `weights` là một **phân phối xác suất có tổng bằng 1**: nó trả lời câu hỏi *"Token `i` nên trích bao nhiêu % thông tin từ từng token `j`?"*. Vì tính độc lập theo hàng nên ta dùng ngay Max-Shift Softmax trên từng hàng!',
        dryRunTrace: '`scores = [0.7071, 0]` -> `weights = [0.6698, 0.3302]` (tổng = 1.0000).',
        whatIsUsed: 'Max-Shift Softmax trên mảng `scores` dài `T_k`.',
        methodApplied: 'Soft Lookup Weighting.',
        whyHere: 'Chú ý ma trận `weights` có kích thước `T × T` -> với chuỗi 100K token, `100K × 100K` tốn hàng chục GB VRAM (đó là lý do FlashAttention không bao giờ lưu ma trận `T × T` ra HBM)!',
        pitfall: 'Áp dụng Softmax theo CỘT thay vì theo HÀNG sẽ phá vỡ ngữ nghĩa tổng trọng số của từng Query!',
        localComplexity: 'O(T_q · T_k)',
      },
      {
        id: 'att-3',
        startLine: 31,
        endLine: 39,
        title: 'Tổng có Trọng số Trên `V`: `output[i] = Σ_j weights[i][j] · V[j]`',
        badge: 'Value Aggregation',
        color: 'emerald',
        mustUnderstand: 'Hãy coi `Q, K, V` như một **Cơ sở dữ liệu Khả vi (Differentiable Dictionary)**: `Q` là câu tìm kiếm, `K` là nhãn chỉ mục để tính độ khớp `weights`, còn `V` là nội dung thực sự được trộn ra đầu ra! Nhờ tách `K` và `V`, mô hình học được 2 vai trò hoàn toàn riêng biệt: "được tìm bằng gì" (`K`) vs "truyền đi thông tin gì" (`V`)!',
        dryRunTrace: '`0.6698 * [10,20] + 0.3302 * [30,40] = [16.604, 26.604]`.',
        whatIsUsed: 'Phép nhân ma trận `weights (T_q × T_k) · V (T_k × d_v)`.',
        methodApplied: 'Weighted Context Vector Blending.',
        whyHere: 'Khép lại hoàn chỉnh khối lõi của Self-Attention & Cross-Attention!',
        pitfall: 'Nhầm chiều đầu ra thành `d_k` thay vì `d_v` (chúng có thể khác nhau!).',
        localComplexity: 'O(T_q · T_k · d_v)',
      },
    ],
    realWorldMappings: [
      { system: 'GPT-4 / Claude / Gemini / FlashAttention', whereUsed: 'Multi-Head Attention (MHA / GQA)', detail: 'Multi-Head Attention chỉ là chạy H khối Scaled Dot-Product Attention này song song trên H không gian con rồi ghép (Concat) lại!' },
    ],
    followUps: [
      { question: 'Grouped-Query Attention (GQA) trong Llama-3/Mistral khác gì Multi-Head Attention (MHA)?', direction: 'Nhiều Query Head dùng CHUNG một cặp Key/Value Head (ví dụ 32 Q heads chia sẻ 8 KV heads) -> giảm **4× dung lượng KV-Cache VRAM** khi phục vụ ngữ cảnh dài mà chất lượng hầu như không đổi!' },
    ],
    testCases: [
      { id: 'att-t1', name: 'Attention chuẩn kiểm chứng giá trị và tổng weights = 1', inputLabel: 'Q=[[1,0]], K=[[1,0],[0,1]], V=[[10,20],[30,40]]', expectedLabel: 'w0≈0.6698, out0≈16.60', verifyScript: `const {output, weights} = scaledDotProductAttention([[1,0]], [[1,0],[0,1]], [[10,20],[30,40]]); const ok = Math.abs(weights[0][0]-0.66976)<1e-3 && Math.abs(weights[0][0]+weights[0][1]-1)<1e-6 && Math.abs(output[0][0]-16.6048)<1e-2; return { pass: ok, actual: JSON.stringify({w:weights[0].map(x=>+x.toFixed(4)), out:output[0].map(x=>+x.toFixed(2))}), expected: 'w≈[0.6698,0.3302], out≈[16.60,26.60]' };` },
    ],
  },
  {
    id: 'ai-causal-mask-attention',
    number: 60,
    track: 'ai-core',
    topic: 'Transformers & LLM Internals',
    title: 'Causal Attention Masking (Autoregressive Decoder)',
    subtitle: 'Che tương lai bằng `-Infinity` TRƯỚC Softmax để mô hình Decoder không gian lận nhìn trước token',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Anthropic', 'Google DeepMind', 'Mistral'],
    primaryPattern: 'Lower-Triangular Causal Mask (`j > i => -Infinity`) Pre-Softmax',
    techniques: ['Upper-Triangular `-Infinity` Mask', 'Pre-Softmax vs Post-Softmax Trap', 'Autoregressive Invariant'],
    timeComplexity: 'O(T² · d)',
    spaceComplexity: 'O(T²)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Viết hàm `causalSelfAttention(Q, K, V)` cho mô hình Decoder (GPT/Llama): token tại vị trí `i` **CHỈ được phép nhìn thấy chính nó và các token quá khứ (`j <= i`)**, tuyệt đối không được nhìn thấy tương lai (`j > i`) -> mọi trọng số `weights[i][j]` với `j > i` PHẢI bằng đúng `0` và tổng các trọng số `j <= i` PHẢI bằng `1`!',
    realContext:
      'Đây chính là thứ biến Encoder (như BERT nhìn 2 chiều) thành **Autoregressive LLM Decoder (GPT/Claude/Llama)** cho phép huấn luyện song song toàn bộ câu dài 8K token trong 1 lượt forward mà không lộ đáp án tương lai!',
    constraints: ['Phải áp dụng mask `-Infinity` TRƯỚC Softmax (KHÔNG phải nhân 0 sau Softmax!)'],
    examples: [
      { input: '3 token Q, K, V', output: 'weights là ma trận tam giác dưới: hàng 0 = [1, 0, 0], hàng 1 = [w10, w11, 0], hàng 2 = [w20, w21, w22]', explanation: 'Token 0 chỉ nhìn được chính nó -> output[0] === V[0]!' },
    ],
    signals: [
      { trigger: 'Sinh ngôn ngữ từng token một (Autoregressive) nhưng vẫn muốn train song song cả câu', meaning: 'Đặt điểm tương lai `scores[i][j] = -Infinity` (với `j > i`) trước khi qua Softmax -> `exp(-Infinity) = 0`!', leadsTo: 'Lower-triangular loop `j <= i` hoặc gán `-Infinity` cho `j > i` trước Softmax' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Đặt `0` vào `scores[i][j]` trước Softmax (SAI!)', approach: 'Tưởng 0 nghĩa là không chú ý.', timeComplexity: 'O(T²·d)', spaceComplexity: 'O(T²)', bottleneckOrWin: 'SAI NẶNG! `exp(0) = 1.0` chứ KHÔNG phải `0` -> mô hình vẫn nhìn thấy tương lai và gian lận hoàn toàn!' },
      { stage: 'Bước 2 — Gán `-Infinity` TRƯỚC Softmax (Optimal)', approach: 'Với mọi `j > i`, đặt score = `-Infinity` (tương đương chỉ tính Softmax trên `0..i`). Khi qua `exp(-Infinity)` ra đúng `0.0` và tổng hàng `0..i` tự động chuẩn hóa về `1.0`!', timeComplexity: 'O(T²·d)', spaceComplexity: 'O(T²)', bottleneckOrWin: 'Giảm luôn 50% phép tính thực tế vì không cần nhân `Q[i]·K[j]` cho nửa tam giác trên!', isOptimal: true },
    ],
    starterCode: `function causalSelfAttention(Q, K, V) {\n  // Token i chỉ được chú ý j <= i (che j > i bằng -Infinity trước Softmax)\n  \n}`,
    referenceSolution: `function causalSelfAttention(Q, K, V) {
  const t = Q.length;
  const dk = Q[0].length;
  const dv = V[0].length;
  const scale = 1 / Math.sqrt(dk);

  const weights = Array.from({ length: t }, () => new Array(t).fill(0));
  const output = Array.from({ length: t }, () => new Array(dv).fill(0));

  for (let i = 0; i < t; i++) {
    const scores = new Array(i + 1);
    let maxS = -Infinity;

    for (let j = 0; j <= i; j++) {
      let dot = 0;
      for (let d = 0; d < dk; d++) dot += Q[i][d] * K[j][d];
      const s = dot * scale;
      scores[j] = s;
      if (s > maxS) maxS = s;
    }

    let sumExp = 0;
    for (let j = 0; j <= i; j++) {
      scores[j] = Math.exp(scores[j] - maxS);
      sumExp += scores[j];
    }

    for (let j = 0; j <= i; j++) {
      const w = scores[j] / sumExp;
      weights[i][j] = w;
      for (let d = 0; d < dv; d++) {
        output[i][d] += w * V[j][d];
      }
    }
  }

  return { output, weights };
}`,
    xrayAnnotations: [
      {
        id: 'cm-1',
        startLine: 10,
        endLine: 20,
        title: 'Bẫy Phỏng vấn #1: Tại sao Dùng `-Infinity` (hoặc Chỉ Duyệt `j <= i`) Chứ KHÔNG Dùng `0`?',
        badge: 'Pre-Softmax `-∞` Mask',
        color: 'rose',
        mustUnderstand: 'Nếu bạn điền `0` vào `scores[i][j]` trước Softmax, `e^0 = 1` nên token tương lai VẪN nhận trọng số dương -> **Data Leakage** (train loss xuống 0 nhưng test thực tế vô dụng!). Còn nếu gán `0` SAU Softmax thì tổng các trọng số còn lại sẽ `< 1` làm sai quy mô tín hiệu! Dùng `-Infinity` trước Softmax (tương đương chỉ duyệt `j = 0..i`) vừa làm `weights[i][j] = 0` với mọi `j > i`, vừa **tiết kiệm 50% FLOPs** (chính là tối ưu Causal FlashAttention)!',
        dryRunTrace: 'Hàng `i = 0`: chỉ duyệt `j = 0` -> `weights[0] = [1, 0, 0]`, `output[0] = V[0]`!',
        whatIsUsed: 'Vòng lặp giới hạn `j <= i` (tương đương toán học 100% với mask `-Infinity` trên `j > i`).',
        methodApplied: 'Triangular Causal Masking + 2x Compute Skipping.',
        whyHere: 'Vừa đảm bảo tính nhân quả tuyệt đối, vừa cắt giảm một nửa số phép nhân.',
        pitfall: 'Nhầm điều kiện `j < i` (bỏ quên chính token `i` hiện tại) sẽ làm hàng `i = 0` rỗng hoàn toàn!',
        localComplexity: 'O(T²·d / 2)',
      },
    ],
    realWorldMappings: [
      { system: 'FlashAttention-2 Causal Mode / GPT / Llama', whereUsed: 'Autoregressive Training & Prefill', detail: 'FlashAttention bỏ qua hoàn toàn các block nằm phía trên đường chéo chính, tăng tốc 1.8x–2x thực tế.' },
    ],
    followUps: [
      { question: 'Ở pha Decode (sinh từng token thứ `t` mới một khi đã có KV-Cache), có còn cần Causal Mask không?', direction: 'KHÔNG! Vì ở bước sinh token `t`, `Q` chỉ có đúng 1 hàng (token mới nhất) còn `K, V` trong KV-Cache chỉ chứa toàn bộ quá khứ `0..t` (không có tương lai nào tồn tại trong cache)!' },
    ],
    testCases: [
      { id: 'cm-t1', name: 'Tam giác trên bằng 0 tuyệt đối & hàng 0 = V[0]', inputLabel: '3 token sequence', expectedLabel: 'weights[0]=[1,0,0], weights[1][2]=0, output[0]=V[0]', verifyScript: `const Q=[[1,0],[0,1],[1,1]]; const K=[[1,0],[0,1],[1,1]]; const V=[[10,0],[20,0],[30,0]]; const {output, weights}=causalSelfAttention(Q,K,V); const ok = weights[0][0]===1 && weights[0][1]===0 && weights[0][2]===0 && weights[1][2]===0 && Math.abs(output[0][0]-10)<1e-6 && Math.abs(weights[1][0]+weights[1][1]-1)<1e-6; return { pass: ok, actual: JSON.stringify({w0:weights[0], w12:weights[1][2], out0:output[0]}), expected: 'lower-triangular causal' };` },
    ],
  },
];
