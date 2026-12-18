import type { CodingProblem } from '../types';

export const AI_CORE_PART2: CodingProblem[] = [
  {
    id: 'ai-positional-encoding',
    number: 61,
    track: 'ai-core',
    topic: 'Transformers & LLM Internals',
    title: 'Sinusoidal Positional Encoding',
    subtitle: 'Tiêm thông tin thứ tự vị trí token vào Self-Attention bằng chuỗi sóng Sin/Cos đa tần số',
    difficulty: 'Easy',
    companies: ['Google DeepMind', 'OpenAI', 'Meta AI'],
    primaryPattern: 'Geometric Wavelength Sinusoidal Embedding (`sin` chẵn / `cos` lẻ)',
    techniques: ['Permutation-Invariant Attention Fix', 'Log-Space Wavelength `exp(-2i/d · ln 10000)`', 'Relative Shift Linearity'],
    timeComplexity: 'O(seqLen · dModel)',
    spaceComplexity: 'O(seqLen · dModel)',
    estimatedMinutes: 15,
    interviewFrequency: 'Cao',
    description:
      'Vì Self-Attention bản chất là phép toán trên **tập hợp (permutation-invariant)** — câu `"Chó cắn người"` và `"Người cắn chó"` cho ra tập vector hệt nhau nếu không có thông tin vị trí!\n\nHãy cài đặt `sinusoidalPositionalEncoding(seqLen, dModel)` tạo ma trận `seqLen × dModel`:\n- Chiều chẵn `2i`: `sin(pos / 10000^(2i / dModel))`\n- Chiều lẻ `2i + 1`: `cos(pos / 10000^(2i / dModel))`',
    realContext:
      'Hiểu Sinusoidal PE là bước đệm trực tiếp để hiểu **RoPE (Rotary Positional Embeddings)** đang dùng trong Llama-3, Qwen, Mistral và DeepSeek (xoay cặp chiều `(2i, 2i+1)` bằng đúng góc tần số hình học này!).',
    constraints: ['`dModel` là số chẵn', 'Không có tham số học, chạy được cho độ dài câu bất kỳ'],
    examples: [
      { input: 'seqLen = 2, dModel = 4', output: 'pos=0 -> [0, 1, 0, 1]; pos=1 -> [sin(1), cos(1), sin(0.01), cos(0.01)]', explanation: 'Chiều đầu dao động nhanh (vị trí gần), chiều sau dao động chậm (vị trí xa).' },
    ],
    signals: [
      { trigger: 'Cần mã hóa vị trí để phép dịch tương đối `PE(pos + k)` biểu diễn tuyến tính được từ `PE(pos)`', meaning: 'Nhờ công thức lượng giác `sin(a+b), cos(a+b)`, dịch vị trí `k` chỉ là 1 phép xoay tuyến tính 2×2!', leadsTo: 'Cặp `(sin, cos)` với bước sóng tăng theo cấp số nhân từ `2π` tới `10000·2π`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Gán số nguyên `[0, 1, 2, ...]` vào embedding', approach: 'Cộng trực tiếp chỉ số vị trí.', timeComplexity: 'O(T·D)', spaceComplexity: 'O(T·D)', bottleneckOrWin: 'Giá trị bùng nổ khi câu dài 10,000 token và phá hỏng thang đo embedding!' },
      { stage: 'Bước 2 — Multi-Frequency Sinusoidal Pairs (Optimal)', approach: 'Các cặp chiều `(2i, 2i+1)` giống như các bit nhị phân liên tục (kim giây, kim phút, kim giờ) nằm gọn trong `[-1, 1]`.', timeComplexity: 'O(T·D)', spaceComplexity: 'O(T·D)', bottleneckOrWin: 'Bị chặn trong `[-1, 1]` và mang tính chất xoay tuyến tính cho khoảng cách tương đối!', isOptimal: true },
    ],
    starterCode: `function sinusoidalPositionalEncoding(seqLen, dModel) {\n  // Chiều chẵn 2i dùng sin, chiều lẻ 2i+1 dùng cos\n  \n}`,
    referenceSolution: `function sinusoidalPositionalEncoding(seqLen, dModel) {
  const pe = Array.from({ length: seqLen }, () => new Array(dModel).fill(0));
  const half = Math.floor(dModel / 2);

  const divTerms = new Array(half);
  for (let i = 0; i < half; i++) {
    divTerms[i] = Math.exp((-2 * i * Math.log(10000)) / dModel);
  }

  for (let pos = 0; pos < seqLen; pos++) {
    for (let i = 0; i < half; i++) {
      const angle = pos * divTerms[i];
      pe[pos][2 * i] = Math.sin(angle);
      pe[pos][2 * i + 1] = Math.cos(angle);
    }
  }

  return pe;
}`,
    xrayAnnotations: [
      {
        id: 'pe-1',
        startLine: 5,
        endLine: 8,
        title: 'Precompute Tần số góc Trong Không gian Log (`exp(-2i · ln(10000) / d)`)',
        badge: 'Log-Space Frequency',
        color: 'cyan',
        mustUnderstand: 'Hãy tưởng tượng `divTerms` giống như **đồng hồ nhiều kim**: cặp chiều đầu quay rất nhanh (phân biệt token kề nhau cách 1–2 vị trí), cặp chiều cuối quay siêu chậm (phân biệt khoảng cách hàng nghìn token). Tính trước `divTerms` bên ngoài vòng `pos` tránh gọi `Math.pow` lặp lại `seqLen` lần!',
        dryRunTrace: 'Với `dModel=4`: `i=0 -> divTerm=1`; `i=1 -> divTerm=1/100 = 0.01`.',
        whatIsUsed: '`Math.exp((-2 * i * Math.log(10000)) / dModel)` (công thức chính xác trong PyTorch!).',
        methodApplied: 'Frequency Precomputation.',
        whyHere: 'Ổn định số học hơn `1 / Math.pow(10000, 2*i/dModel)` và nhanh hơn hẳn.',
        pitfall: 'Quên dùng `2 * i` (lại viết `i / dModel`) sẽ làm sai gấp đôi bước sóng của cặp `(sin, cos)`!',
        localComplexity: 'O(D/2)',
      },
      {
        id: 'pe-2',
        startLine: 10,
        endLine: 16,
        title: 'Cặp `(sin, cos)` và Cầu nối Sang RoPE (Rotary Embeddings)',
        badge: 'Rotational Geometry',
        color: 'emerald',
        mustUnderstand: 'Lý do cặp `(sin, cos)` cực kỳ thiên tài: `PE(pos + k)` luôn là phép **xoay 2D** của `PE(pos)` theo góc chỉ phụ thuộc `k`. RoPE (Llama-3) tiến thêm 1 bước: thay vì CỘNG `PE` vào embedding đầu vào, nó **XOAY trực tiếp `Q` và `K`** bằng chính góc `angle = pos * divTerms[i]` -> tích vô hướng `Q_m · K_n` tự động chỉ phụ thuộc khoảng cách tương đối `(m - n)`!',
        dryRunTrace: '`pos=0` luôn cho `[0, 1, 0, 1, ...]` vì `sin(0)=0, cos(0)=1`.',
        whatIsUsed: '`pe[pos][2*i] = Math.sin(angle); pe[pos][2*i+1] = Math.cos(angle);`.',
        methodApplied: 'Interleaved Trigonometric Encoding.',
        whyHere: 'Nắm vững điều này trả lời trọn vẹn mọi câu hỏi phỏng vấn về Position Encoding & Context Length Extension (YaRN / RoPE Scaling)!',
        pitfall: 'Nhầm công thức cộng vào `V`: trong RoPE chỉ xoay `Q` và `K`, KHÔNG xoay `V`!',
        localComplexity: 'O(seqLen · dModel)',
      },
    ],
    realWorldMappings: [
      { system: 'Llama-3 / DeepSeek / Qwen (RoPE)', whereUsed: 'Rotary Position Embedding Base θ=500,000', detail: 'Tăng cơ số `10000` lên `500000` giúp mở rộng cửa sổ ngữ cảnh từ 4K lên 128K token!' },
    ],
    followUps: [
      { question: 'Làm sao mở rộng context length của mô hình RoPE từ 8K lên 128K?', direction: 'Tăng base `θ` (NTK-aware scaling / YaRN) để kéo giãn bước sóng các chiều tần số thấp, tránh hiện tượng ngoại suy góc chưa từng thấy lúc pre-train!' },
    ],
    testCases: [
      { id: 'pe-t1', name: 'pos=0 và pos=1 với dModel=4', inputLabel: 'seqLen=2, dModel=4', expectedLabel: 'pos0=[0,1,0,1], pos1=[sin(1),cos(1),sin(0.01),cos(0.01)]', verifyScript: `const pe=sinusoidalPositionalEncoding(2,4); const ok=Math.abs(pe[0][0])<1e-6 && Math.abs(pe[0][1]-1)<1e-6 && Math.abs(pe[1][0]-Math.sin(1))<1e-5 && Math.abs(pe[1][2]-Math.sin(0.01))<1e-5; return { pass: ok, actual: JSON.stringify(pe.map(r=>r.map(x=>+x.toFixed(4)))), expected: 'exact sin/cos' };` },
    ],
  },
  {
    id: 'ai-bpe-tokenizer',
    number: 62,
    track: 'ai-core',
    topic: 'Tokenization & LLM',
    title: 'Byte-Pair Encoding (BPE) Tokenizer Merge',
    subtitle: 'Tự code thuật toán nén từ vựng subword đằng sau GPT-4 (`tiktoken`), Claude và Llama',
    difficulty: 'Hard',
    companies: ['OpenAI', 'Anthropic', 'Mistral', 'HuggingFace'],
    primaryPattern: 'Greedy Iterative Pair-Frequency Compression (Subword BPE)',
    techniques: ['Adjacent Bigram Counting', 'Greedy Most-Frequent Merge', 'Subword Vocabulary Building'],
    timeComplexity: 'O(numMerges · TotalTokens)',
    spaceComplexity: 'O(TotalTokens)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Tại sao LLM không tách theo từng chữ cái (quá dài) cũng không tách theo từng từ (gặp lỗi Out-Of-Vocabulary với từ mới/code)? Câu trả lời là **Byte-Pair Encoding (BPE)**!\n\nViết hàm `trainBPE(tokens, numMerges)` nhận vào mảng ký tự/token ban đầu `tokens` (ví dụ `["l","o","w","_","l","o","w","e","r"]`) và thực hiện `numMerges` lượt:\n- Mỗi lượt đếm tần suất mọi **cặp kề nhau `(a, b)`**, tìm cặp xuất hiện nhiều nhất (hòa thì lấy cặp xuất hiện đầu tiên / theo thứ tự từ điển), gộp mọi lần xuất hiện không chồng lấn của `(a, b)` thành `a + b`.\n- Trả về `{ tokens: compressedTokens, merges }`!',
    realContext:
      'Đây chính xác là thuật toán lõi của **`tiktoken` (OpenAI)** và **SentencePiece**: giải thích vì sao LLM hay đếm sai số chữ cái trong `"strawberry"` (vì nó nhìn thấy subword token `["str", "aw", "berry"]` chứ không phải từng ký tự)!',
    constraints: ['Không gộp chồng lấn: `"aaa"` gộp cặp `("a","a")` thành `["aa", "a"]` (không phải 2 lần!)'],
    examples: [
      { input: 'tokens = ["a","b","a","b","c"], numMerges = 1', output: 'tokens = ["ab","ab","c"], merges = [["a","b"]]', explanation: 'Cặp ("a","b") xuất hiện 2 lần -> gộp thành "ab".' },
    ],
    signals: [
      { trigger: 'Xây dựng từ vựng subword tự động thích nghi theo tần suất xuất hiện dữ liệu', meaning: 'Lặp `numMerges` lần: đếm cặp kề -> chọn cặp hot nhất -> quét từ trái sang phải thay thế (bỏ qua 2 bước khi khớp để không chồng lấn).', leadsTo: 'Bigram Frequency Map + Linear Non-Overlapping Merge Pass' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng `string.replaceAll` trên chuỗi phẳng', approach: 'Ghép thành chuỗi rồi replace.', timeComplexity: 'Sai ranh giới token!', spaceComplexity: 'O(N)', bottleneckOrWin: 'SAI! Không phân biệt được ranh giới giữa token `["a","bc"]` và `["ab","c"]`!' },
      { stage: 'Bước 2 — Array Token Stream + Non-Overlapping Scan (Optimal)', approach: 'Giữ nguyên mảng token, dùng dấu phân cách duy nhất khi đếm cặp, và nhảy `i += 2` mỗi khi gộp khớp!', timeComplexity: 'O(numMerges · N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Giữ nguyên 100% ranh giới token và đúng tuyệt đối với cặp trùng `"aaa"`!', isOptimal: true },
    ],
    starterCode: `function trainBPE(initialTokens, numMerges) {\n  // Trả về { tokens, merges }\n  \n}`,
    referenceSolution: `function trainBPE(initialTokens, numMerges) {
  let tokens = [...initialTokens];
  const merges = [];

  for (let step = 0; step < numMerges; step++) {
    if (tokens.length < 2) break;

    const pairCounts = new Map();
    let bestPair = null;
    let bestCount = 0;

    for (let i = 0; i < tokens.length - 1; i++) {
      const key = tokens[i] + '\\0' + tokens[i + 1];
      const count = (pairCounts.get(key) ?? 0) + 1;
      pairCounts.set(key, count);
      if (count > bestCount) {
        bestCount = count;
        bestPair = [tokens[i], tokens[i + 1]];
      }
    }

    if (!bestPair || bestCount < 1) break;
    merges.push(bestPair);

    const nextTokens = [];
    const mergedStr = bestPair[0] + bestPair[1];
    let i = 0;
    while (i < tokens.length) {
      if (
        i + 1 < tokens.length &&
        tokens[i] === bestPair[0] &&
        tokens[i + 1] === bestPair[1]
      ) {
        nextTokens.push(mergedStr);
        i += 2;
      } else {
        nextTokens.push(tokens[i]);
        i += 1;
      }
    }
    tokens = nextTokens;
  }

  return { tokens, merges };
}`,
    xrayAnnotations: [
      {
        id: 'bpe-1',
        startLine: 8,
        endLine: 20,
        title: 'Khóa Phân cách `\\0` (Null Byte) Chống Nhầm Ranh giới Token',
        badge: 'Delimiter-Safe Bigram',
        color: 'cyan',
        mustUnderstand: 'Tại sao nối cặp bằng `tokens[i] + "\\0" + tokens[i+1]` thay vì `tokens[i] + tokens[i+1]`? Vì cặp `("a", "bc")` và cặp `("ab", "c")` nếu nối thẳng đều ra `"abc"` -> **đếm nhầm 2 cặp khác nhau thành 1**!',
        dryRunTrace: '`["a","b","a","b","c"]`: `a\\0b -> 2`, `b\\0a -> 1`, `b\\0c -> 1` -> chọn `["a", "b"]`.',
        whatIsUsed: '`pairCounts` Map với khóa chứa ký tự phân cách `\\0`.',
        methodApplied: 'Unambiguous Tuple Hashing.',
        whyHere: 'Bảo vệ hoàn toàn cấu trúc mảng token qua nhiều vòng gộp dài.',
        pitfall: 'Dùng dấu cách `" "` làm delimiter sẽ vỡ ngay khi văn bản chứa ký tự khoảng trắng thật!',
        localComplexity: 'O(N) mỗi lượt',
      },
      {
        id: 'bpe-2',
        startLine: 25,
        endLine: 41,
        title: 'Quét Trái-sang-Phải Nhảy `i += 2` Chống Gộp Chồng Lấn',
        badge: 'Non-Overlapping Merge',
        color: 'amber',
        mustUnderstand: 'Khi gộp cặp `("a", "a")` trên chuỗi `["a", "a", "a"]`: tại `i = 0` ta gộp 2 chữ `a` đầu thành `"aa"` và **nhảy `i += 2`** (tới `i = 2`) để giữ nguyên chữ `"a"` thứ 3 -> kết quả `["aa", "a"]`! Lưu lại danh sách `merges` theo đúng thứ tự là chìa khóa để hàm `encode(newText)` về sau tái áp dụng đúng thứ tự ưu tiên!',
        dryRunTrace: '`["a","a","a"]` -> `i=0` khớp -> push `"aa"`, `i=2` -> push `"a"` -> `["aa","a"]`!',
        whatIsUsed: 'Vòng `while (i < tokens.length)` nhảy `i += 2` khi khớp, `i += 1` khi không khớp.',
        methodApplied: 'Greedy Left-to-Right Token Rewriting.',
        whyHere: 'Đây là bước cốt lõi mà mọi tokenizer production (OpenAI tiktoken, HuggingFace tokenizers) thực hiện (có dùng thêm Priority Queue + Doubly Linked List để chạy O(N log N) trên hàng tỷ byte)!',
        pitfall: 'Nhảy `i += 1` thay vì `i += 2` sẽ gộp chồng lấn biến `["a","a","a"]` thành `["aa","aa"]` sai hoàn toàn!',
        localComplexity: 'O(N) mỗi lượt',
      },
    ],
    realWorldMappings: [
      { system: 'OpenAI `tiktoken` / Llama-3 Tokenizer', whereUsed: 'Byte-Level BPE (Vocab 100K–128K)', detail: 'Chạy trên chuỗi UTF-8 bytes (256 token gốc) nên không bao giờ gặp token `<UNK>` với bất kỳ ngôn ngữ hay emoji nào!' },
    ],
    followUps: [
      { question: 'Làm sao tối ưu bước tìm cặp hot nhất từ O(M · N) xuống nhanh hơn khi train trên 100GB text?', direction: 'Pre-tokenize thành từ + đếm tần suất từ (Word Count Map) trước, và dùng **Max-Heap + Inverted Index** chỉ cập nhật cục bộ các cặp kề xung quanh vị trí vừa merge!' },
    ],
    testCases: [
      { id: 'bpe-t1', name: 'Gộp 2 lượt chuẩn', inputLabel: '["a","b","a","b","c","a","b","c"], numMerges=2', expectedLabel: 'merges=[["a","b"],["ab","c"]], tokens=["ab","abc","abc"]', verifyScript: `const r=trainBPE(['a','b','a','b','c','a','b','c'], 2); const ok=JSON.stringify(r.merges)==='[["a","b"],["ab","c"]]' && JSON.stringify(r.tokens)==='["ab","abc","abc"]'; return { pass: ok, actual: JSON.stringify(r), expected: 'merges=[["a","b"],["ab","c"]]' };` },
      { id: 'bpe-t2', name: 'Bẫy không gộp chồng lấn ["a","a","a"]', inputLabel: '["a","a","a"], numMerges=1', expectedLabel: '["aa","a"]', verifyScript: `const r=trainBPE(['a','a','a'], 1); return { pass: JSON.stringify(r.tokens)==='["aa","a"]', actual: JSON.stringify(r.tokens), expected: '["aa","a"]' };` },
    ],
  },
  {
    id: 'ai-topk-topp-sampling',
    number: 63,
    track: 'ai-core',
    topic: 'LLM Decoding & Sampling',
    title: 'Temperature, Top-K & Top-P (Nucleus) Sampling',
    subtitle: 'Tự code bộ lọc phân phối sinh token LLM theo đúng thứ tự: Temperature → Softmax → Top-K → Top-P → Renorm',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Anthropic', 'Together AI', 'vLLM'],
    primaryPattern: 'Logit Temperature Scaling + Top-K / Nucleus Cutoff + Renormalization',
    techniques: ['Temperature Scaling (`z / T`)', 'Top-K Truncation', 'Nucleus Top-P (Include Crossing Token!)', 'Probability Renormalization'],
    timeComplexity: 'O(V log V)',
    spaceComplexity: 'O(V)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Viết hàm `filterSamplingProbs(logits, { temperature = 1.0, topK = 0, topP = 1.0 })` trả về mảng phân phối xác suất đã lọc và **chuẩn hóa lại về tổng = 1.0** (các token bị loại có xác suất `0`):\n1. Chia `logits` cho `temperature` (`T -> 0` tương đương Greedy argmax).\n2. Tính Stable Softmax.\n3. Nếu `topK > 0`, chỉ giữ `topK` token cao nhất.\n4. Nếu `topP < 1.0`, duyệt từ xác suất cao xuống thấp và giữ tập nhỏ nhất có **tổng tích lũy `>= topP`** (BẮT BUỘC giữ cả token vừa làm tổng vượt qua `topP`, và luôn giữ ít nhất 1 token!).\n5. Chuẩn hóa lại các xác suất còn lại sao cho tổng bằng đúng `1.0`.',
    realContext:
      'Đây chính xác là tầng Sampler chạy ở cuối MỌI bước sinh token của OpenAI API, Anthropic API, vLLM và Ollama!',
    constraints: ['Nếu `temperature <= 0`, trả one-hot (Greedy Decoding) tại argmax!', 'Luôn giữ tối thiểu 1 token kể cả khi token top-1 đã lớn hơn `topP`'],
    examples: [
      { input: 'probs=[0.5, 0.3, 0.15, 0.05], topP=0.7', output: 'giữ 2 token đầu (0.5+0.3=0.8 >= 0.7) -> chuẩn hóa thành [0.625, 0.375, 0, 0]', explanation: 'Token thứ 2 đẩy tổng vượt 0.7 nên ĐƯỢC GIỮ LẠI; 2 token đuôi bị cắt về 0.' },
    ],
    signals: [
      { trigger: 'Cắt bỏ đuôi xác suất dài (long-tail hallucinations) khi sinh văn bản LLM', meaning: 'Top-K cố định số lượng token, còn Top-P (Nucleus) tự động co giãn theo độ tự tin của mô hình (khi tự tin giữ 1–2 token, khi sáng tạo giữ 20 token)!', leadsTo: 'Sort giảm dần theo prob -> cắt Top-K -> cắt Top-P (giữ token chạm ngưỡng) -> chia lại tổng' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Cắt Top-P quên giữ token vượt ngưỡng', approach: 'Dừng trước khi thêm token làm `cumSum >= topP`.', timeComplexity: 'O(V log V)', spaceComplexity: 'O(V)', bottleneckOrWin: 'SAI! Nếu token #1 có xác suất `0.95` và `topP = 0.9`, tập được giữ sẽ **RỖNG HOÀN TOÀN**!' },
      { stage: 'Bước 2 — Keep-Before-Break + Renormalize (Optimal)', approach: 'Luôn thêm token hiện tại vào tập giữ, cộng `cumSum += p`, SAU ĐÓ mới kiểm tra `if (cumSum >= topP) break;` -> cuối cùng chia lại tổng các token giữ!', timeComplexity: 'O(V log V)', spaceComplexity: 'O(V)', bottleneckOrWin: 'Xử lý hoàn hảo mọi biên `T=0`, `topK`, `topP`!', isOptimal: true },
    ],
    starterCode: `function filterSamplingProbs(logits, { temperature = 1.0, topK = 0, topP = 1.0 } = {}) {\n  // Trả về mảng xác suất dài logits.length có tổng = 1 (token bị loại = 0)\n  \n}`,
    referenceSolution: `function filterSamplingProbs(logits, { temperature = 1.0, topK = 0, topP = 1.0 } = {}) {
  const n = logits.length;
  const out = new Array(n).fill(0);
  if (n === 0) return out;

  if (temperature <= 0) {
    let bestIdx = 0;
    for (let i = 1; i < n; i++) if (logits[i] > logits[bestIdx]) bestIdx = i;
    out[bestIdx] = 1;
    return out;
  }

  let maxScaled = -Infinity;
  const scaled = new Array(n);
  for (let i = 0; i < n; i++) {
    scaled[i] = logits[i] / temperature;
    if (scaled[i] > maxScaled) maxScaled = scaled[i];
  }

  let sumExp = 0;
  const items = new Array(n);
  for (let i = 0; i < n; i++) {
    const e = Math.exp(scaled[i] - maxScaled);
    sumExp += e;
    items[i] = { idx: i, prob: e };
  }
  for (let i = 0; i < n; i++) items[i].prob /= sumExp;

  items.sort((a, b) => b.prob - a.prob);

  const kLimit = topK > 0 ? Math.min(topK, n) : n;
  const kept = [];
  let cumProb = 0;

  for (let i = 0; i < kLimit; i++) {
    kept.push(items[i]);
    cumProb += items[i].prob;
    if (cumProb >= topP) break;
  }

  for (const item of kept) {
    out[item.idx] = item.prob / cumProb;
  }
  return out;
}`,
    xrayAnnotations: [
      {
        id: 'samp-1',
        startLine: 6,
        endLine: 18,
        title: 'Bản chất Toán học của `temperature` (`logits / T`)',
        badge: 'Temperature Scaling',
        color: 'cyan',
        mustUnderstand: 'Tại sao `T < 1` làm câu trả lời chắc chắn/bảo thủ, còn `T > 1` làm sáng tạo/ngẫu nhiên?\n- Khi `T < 1`: chia cho số nhỏ làm **khoảng cách giữa các logit phình to ra** -> Softmax dồn gần hết xác suất vào token cao nhất (đỉnh nhọn).\n- Khi `T > 1`: chia cho số lớn làm các logit xích lại gần nhau -> phân phối phẳng hơn, token hiếm có cơ hội được chọn.\n- Khi `T === 0`: bắt buộc tách nhánh **Greedy Argmax** để không chia cho `0`!',
        dryRunTrace: '`logits=[2, 1]` với `T=0.5` thành `[4, 2]` (chênh 2 -> `p=[0.88, 0.12]`), còn `T=2.0` thành `[1, 0.5]` (chênh 0.5 -> `p=[0.62, 0.38]`)!',
        whatIsUsed: '`if (temperature <= 0)` greedy guard + `logits[i] / temperature`.',
        methodApplied: 'Entropy Control via Temperature Scaling.',
        whyHere: 'Chặn chia cho 0 và kiểm soát độ ngẫu nhiên sinh văn bản.',
        pitfall: 'Nhân `logits * temperature` thay vì chia sẽ làm ngược hoàn toàn hiệu ứng của Temperature!',
        localComplexity: 'O(V)',
      },
      {
        id: 'samp-2',
        startLine: 31,
        endLine: 43,
        title: 'Quy tắc "Push-Before-Break" cho Nucleus Top-P & Renormalization',
        badge: 'Nucleus Cutoff + Renorm',
        color: 'amber',
        mustUnderstand: 'Hãy chú ý 2 dòng vàng:\n1. **`kept.push(items[i])` TRƯỚC `if (cumProb >= topP) break`**: Đảm bảo luôn giữ tối thiểu 1 token VÀ giữ đúng token làm tổng tích lũy vừa vượt ngưỡng `topP`!\n2. **`item.prob / cumProb`**: Sau khi cắt bỏ đuôi, tổng các xác suất còn lại chỉ bằng `cumProb < 1` -> BẮT BUỘC chia lại cho `cumProb` để tổng xác suất hợp lệ bằng `1.0` trước khi bốc thăm (multinomial draw)!',
        dryRunTrace: 'Token đã sort `[0.5, 0.3, 0.15, 0.05]`, `topP=0.7`: giữ `0.5` (`cum=0.5`), giữ `0.3` (`cum=0.8 >= 0.7` -> break!) -> chia cho `0.8` ra `[0.625, 0.375, 0, 0]`!',
        whatIsUsed: 'Cắt `kLimit`, cộng dồn `cumProb`, và chuẩn hóa `item.prob / cumProb`.',
        methodApplied: 'Truncated Distribution Renormalization.',
        whyHere: 'Đặt lại đúng vị trí index gốc `out[item.idx]` để caller lấy mẫu theo đúng token ID!',
        pitfall: 'Quên lưu `idx` gốc trước khi `.sort()` sẽ làm mất ánh xạ về token ID ban đầu!',
        localComplexity: 'O(V log V)',
      },
    ],
    realWorldMappings: [
      { system: 'vLLM / TensorRT-LLM / OpenAI API', whereUsed: 'GPU Logit Processor Pipeline', detail: 'Chuỗi bộ lọc: Repetition Penalty → Temperature → Top-K → Top-P → Multinomial Sample.' },
    ],
    followUps: [
      { question: 'Min-P Sampling (phổ biến trên Llama.cpp/vLLM mới) khắc phục điểm yếu nào của Top-P?', direction: 'Min-P giữ mọi token có xác suất `>= min_p * p_max` (tỷ lệ theo độ tự tin của token mạnh nhất) -> cắt sạch rác khi model chắc chắn và giữ được nhiều từ sáng tạo khi model phân vân!' },
    ],
    testCases: [
      { id: 'samp-t1', name: 'Greedy khi temperature = 0', inputLabel: '[1, 5, 3], T=0', expectedLabel: '[0, 1, 0]', verifyScript: `const p=filterSamplingProbs([1,5,3],{temperature:0}); return { pass: JSON.stringify(p)==='[0,1,0]', actual: JSON.stringify(p), expected: '[0,1,0]' };` },
      { id: 'samp-t2', name: 'Top-K = 2 & Renormalize tổng = 1', inputLabel: '[0, 2, 1, -5], topK=2', expectedLabel: 'chỉ index 1 & 2 > 0, tổng = 1', verifyScript: `const p=filterSamplingProbs([0,2,1,-5],{topK:2}); const sum=p.reduce((a,b)=>a+b,0); const ok=p[0]===0 && p[3]===0 && p[1]>p[2] && p[2]>0 && Math.abs(sum-1)<1e-6; return { pass: ok, actual: p.map(x=>+x.toFixed(3)).join(','), expected: '0,0.731,0.269,0' };` },
      { id: 'samp-t3', name: 'Top-P luôn giữ ít nhất 1 token kể cả khi top1 > topP', inputLabel: '[10, 0, 0], topP=0.5', expectedLabel: 'p[0] === 1', hidden: true, verifyScript: `const p=filterSamplingProbs([10,0,0],{topP:0.5}); return { pass: Math.abs(p[0]-1)<1e-6 && p[1]===0 && p[2]===0, actual: JSON.stringify(p), expected: '[1,0,0]' };` },
    ],
  },
  {
    id: 'ai-beam-search',
    number: 64,
    track: 'ai-core',
    topic: 'LLM Decoding & Sampling',
    title: 'Beam Search Decoding with Length Penalty',
    subtitle: 'Tìm chuỗi sinh xác suất cao nhất bằng cộng Log-Prob, cắt tỉa Top-B & Length Normalization',
    difficulty: 'Hard',
    companies: ['Google', 'Meta AI', 'OpenAI', 'DeepL'],
    primaryPattern: 'Pruned Best-First Search in Log-Probability Space',
    techniques: ['Log-Prob Sum (Avoid Underflow)', 'Top-B Beam Pruning', 'Length Penalty `logP / len^α`', 'EOS Completed Pool'],
    timeComplexity: 'O(maxSteps · B · V)',
    spaceComplexity: 'O(B · maxSteps)',
    estimatedMinutes: 30,
    interviewFrequency: 'Cao',
    description:
      'Greedy Decoding có thể bỏ lỡ câu dịch/sinh tốt hơn chỉ vì bước đầu chọn nhầm token cao hơn 0.01! Hãy cài đặt `beamSearch(getNextProbs, { beamWidth, maxSteps, eosToken, alpha })`:\n- `getNextProbs(seq)`: trả về mảng `[token, prob]` cho bước kế tiếp.\n- Cộng **log-xác suất** (`score + Math.log(prob)`) thay vì nhân xác suất (chống underflow về `0` sau 50 token!).\n- Giữ lại tối đa `beamWidth` ứng viên tốt nhất mỗi bước; khi gặp `eosToken` đưa vào tập `completed`.\n- Xếp hạng cuối cùng theo **`score / (seq.length ** alpha)`** (Length Penalty chống thiên vị câu quá ngắn!).',
    realContext:
      'Beam Search là thuật toán giải mã chuẩn cho **Machine Translation (Google Translate/DeepL)**, **ASR Speech-to-Text (Whisper)** và **Best-of-N Reasoning**!',
    constraints: ['Dùng `Math.log(prob)` thay vì nhân `prob`', 'Chấm điểm cuối cùng có chia `length ** alpha`'],
    examples: [
      { input: 'B=2: nhánh A bắt đầu 0.6 rồi 0.1 (=0.06); nhánh B bắt đầu 0.4 rồi 0.9 (=0.36)', output: 'chọn nhánh B thay vì bị lừa bởi Greedy chọn nhánh A!', explanation: 'Beam width >= 2 giữ được nhánh B qua bước 1 để thắng áp đảo ở bước 2.' },
    ],
    signals: [
      { trigger: 'Tìm chuỗi đầu ra tối ưu toàn cục hơn Greedy mà không bùng nổ `V^T`', meaning: 'Duy trì song song `B` giả thuyết tốt nhất tại mỗi bước trong không gian cộng log-xác suất.', leadsTo: 'Beam Search + Completed Pool + Length Penalty Normalization' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Nhân trực tiếp xác suất `p1 * p2 * ... * p100`', approach: 'Giữ tích xác suất.', timeComplexity: 'O(T·B·V)', spaceComplexity: 'O(B·T)', bottleneckOrWin: '`0.1^325` underflow ngay về `0.0` trong float64!' },
      { stage: 'Bước 2 — Log-Prob Addition + Length Normalization (Optimal)', approach: 'Cộng `Math.log(p)` (tổng số âm) -> chia cho `len ** alpha` để câu dài không bị phạt oan vì cộng nhiều số âm hơn câu ngắn!', timeComplexity: 'O(T·B·V)', spaceComplexity: 'O(B·T)', bottleneckOrWin: 'Cân bằng hoàn hảo giữa chất lượng câu dài và độ ổn định số học!', isOptimal: true },
    ],
    starterCode: `function beamSearch(getNextProbs, { beamWidth = 2, maxSteps = 5, eosToken = '<EOS>', alpha = 0.7 } = {}) {\n  // Trả về { tokens, score } tốt nhất theo score / (len ** alpha)\n  \n}`,
    referenceSolution: `function beamSearch(getNextProbs, {
  beamWidth = 2,
  maxSteps = 5,
  eosToken = '<EOS>',
  alpha = 0.7,
} = {}) {
  let beams = [{ tokens: [], logProb: 0 }];
  const completed = [];

  for (let step = 0; step < maxSteps; step++) {
    if (beams.length === 0) break;
    const candidates = [];

    for (const beam of beams) {
      const nextDist = getNextProbs(beam.tokens);
      for (const [tok, prob] of nextDist) {
        if (prob <= 0) continue;
        const nextBeam = {
          tokens: [...beam.tokens, tok],
          logProb: beam.logProb + Math.log(prob),
        };
        if (tok === eosToken) {
          completed.push(nextBeam);
        } else {
          candidates.push(nextBeam);
        }
      }
    }

    candidates.sort((a, b) => b.logProb - a.logProb);
    beams = candidates.slice(0, beamWidth);
  }

  const pool = completed.length > 0 ? completed : beams;
  const rankScore = (b) => b.logProb / Math.pow(Math.max(1, b.tokens.length), alpha);

  pool.sort((a, b) => rankScore(b) - rankScore(a));
  return { tokens: pool[0].tokens, score: rankScore(pool[0]) };
}`,
    xrayAnnotations: [
      {
        id: 'bs-1',
        startLine: 14,
        endLine: 27,
        title: 'Chuyển Tích Xác suất Thành Tổng Log-Prob (`logProb + Math.log(prob)`)',
        badge: 'Log-Space Accumulation',
        color: 'cyan',
        mustUnderstand: 'Vì `log(a · b) = log(a) + log(b)` và `log` là hàm tăng nghiêm ngặt, tối đa hóa tích xác suất tương đương 100% tối đa hóa tổng `log(prob)`. Nhờ đó ta biến phép nhân dễ underflow thành phép cộng an toàn tuyệt đối!',
        dryRunTrace: 'Nhánh A: `log(0.6)+log(0.1) = -2.81`; Nhánh B: `log(0.4)+log(0.9) = -1.02` -> B thắng áp đảo!',
        whatIsUsed: '`beam.logProb + Math.log(prob)` và tách riêng nhánh gặp `eosToken` sang `completed`.',
        methodApplied: 'Log-Probability Beam Expansion.',
        whyHere: 'Tách `completed` giúp các câu đã kết thúc không bị nối dài thêm token rác.',
        pitfall: 'Không lọc `prob <= 0` sẽ đẩy `Math.log(0) = -Infinity` hoặc `NaN` vào ứng viên.',
        localComplexity: 'O(B · V) mỗi bước',
      },
      {
        id: 'bs-2',
        startLine: 34,
        endLine: 38,
        title: 'Tại sao Cần Length Penalty (`logProb / len^alpha`)?',
        badge: 'Length Normalization',
        color: 'amber',
        mustUnderstand: 'Vì xác suất `p <= 1`, nên `Math.log(p) <= 0` (LUÔN ÂM!). Câu càng dài càng cộng thêm nhiều số âm -> nếu chỉ so raw `logProb`, Beam Search sẽ **luôn thiên vị chọn các câu cụt ngủn kết thúc sớm bằng `<EOS>`**! Chia cho `len ** alpha` (với `alpha ≈ 0.6–0.8`, chia một số âm cho số dương lớn hơn làm nó **ít âm hơn / lớn hơn**) giúp câu dài và câu ngắn cạnh tranh công bằng!',
        dryRunTrace: 'Câu ngắn 2 token `logP = -1.0` -> `-1.0 / 2^0.7 = -0.615`. Câu dài 5 token `logP = -1.8` -> `-1.8 / 5^0.7 = -0.583` -> câu dài đầy đủ ý thắng!',
        whatIsUsed: '`b.logProb / Math.pow(Math.max(1, b.tokens.length), alpha)`.',
        methodApplied: 'Wu et al. (Google NMT) Length Penalty.',
        whyHere: 'Kiến thức nền bắt buộc khi phỏng vấn về Decoding Algorithms.',
        pitfall: 'Quên fallback `completed.length > 0 ? completed : beams` sẽ crash khi không có nhánh nào sinh ra `<EOS>` trong `maxSteps`!',
        localComplexity: 'O(B log B)',
      },
    ],
    realWorldMappings: [
      { system: 'OpenAI Whisper / Google Translate', whereUsed: 'Beam Search Decoding (B=5)', detail: 'Tăng đáng kể BLEU/WER score so với Greedy Decoding nhờ sửa được sai lầm cục bộ ở các từ đầu câu.' },
    ],
    followUps: [
      { question: 'So sánh Beam Search với Sampling (Top-P/Temperature) — khi nào dùng cái nào?', direction: 'Beam Search cho bài toán có đáp án chuẩn (Dịch máy, Nhận diện giọng nói, OCR); Top-P/Temperature Sampling cho chat/sáng tạo/reasoning để tránh câu trả lời lặp nhàm chán!' },
    ],
    testCases: [
      { id: 'bs-t1', name: 'Beam Search vượt qua bẫy cục bộ của Greedy', inputLabel: 'A: 0.6->0.1 vs B: 0.4->0.9, beamWidth=2', expectedLabel: '["B", "win", "<EOS>"]', verifyScript: `const next=(seq)=>{ if(seq.length===0) return [['A',0.6],['B',0.4]]; if(seq[0]==='A' && seq.length===1) return [['lose',0.1]]; if(seq[0]==='B' && seq.length===1) return [['win',0.9]]; return [['<EOS>',1.0]]; }; const res=beamSearch(next,{beamWidth:2,maxSteps:4}); return { pass: JSON.stringify(res.tokens)==='["B","win","<EOS>"]', actual: JSON.stringify(res.tokens), expected: '["B","win","<EOS>"]' };` },
    ],
  },
  {
    id: 'ai-lora-forward',
    number: 65,
    track: 'ai-core',
    topic: 'Fine-Tuning & PEFT',
    title: 'LoRA Forward Pass (`W·x + (α/r)·B(A·x)`)',
    subtitle: 'Tự code Low-Rank Adaptation — vì sao nhân `B·(A·x)` tiết kiệm 100× FLOPs so với `(B·A)·x`?',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Meta AI', 'HuggingFace', 'Databricks'],
    primaryPattern: 'Low-Rank Matrix Decomposition + Associative Computation Order `B(Ax)`',
    techniques: ['Frozen Base Weight `W`', 'Low-Rank Bottleneck `r << d`', 'Scaling Factor `alpha / r`', 'Zero-Init B (`ΔW = 0` at step 0)'],
    timeComplexity: 'O(d_out · d_in + r · (d_in + d_out))',
    spaceComplexity: 'O(r · (d_in + d_out)) trainable',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Fine-tune toàn bộ trọng số mô hình 70B cần hàng trăm GB VRAM! **LoRA** đóng băng ma trận gốc `W (d_out × d_in)` và chỉ huấn luyện 2 ma trận siêu mỏng `A (r × d_in)` và `B (d_out × r)` với `r << d`.\n\nViết hàm `loraForward(x, W, A, B, alpha)` tính `y = W·x + (alpha / r) · B · (A · x)` cho vector đầu vào `x` (độ dài `d_in`).',
    realContext:
      'LoRA & QLoRA là tiêu chuẩn công nghiệp cho Fine-Tuning LLM — thậm chí cho phép **Multi-Tenant LoRA Serving** (1 bản sao base model 70B phục vụ đồng thời 100 khách hàng với 100 adapter LoRA chỉ vài MB mỗi cái)!',
    constraints: ['PHẢI tính `h = A · x` (ra vector ngắn độ dài `r`) rồi mới tính `B · h` — KHÔNG được nhân ma trận `B · A` cỡ `d_out × d_in`!'],
    examples: [
      { input: 'x=[1,2], W=[[1,0],[0,1]], A=[[1,1]], B=[[2],[3]], alpha=2 (r=1)', output: 'W·x=[1,2], A·x=[3], (2/1)·B(Ax)=[12,18] -> y=[13,20]', explanation: 'Nhánh LoRA đi qua nút cổ chai chiều r=1 rồi cộng vào nhánh chính.' },
    ],
    signals: [
      { trigger: 'Fine-tune mô hình khổng lồ với 1% tham số + giữ nguyên tốc độ inference bằng cách gộp trọng số (`W_merged = W + (α/r)BA`)', meaning: 'Giả thuyết hạng thấp (Intrinsic Low Rank): ma trận cập nhật `ΔW` có thể phân tích thành `B · A`!', leadsTo: 'Tính `base = W·x`, `hidden = A·x` (`r` chiều), `delta = B·hidden`, cộng `base + (alpha/r)·delta`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Nhân `deltaW = B × A` rồi mới nhân `x`', approach: 'Tạo ma trận đầy đủ `d_out × d_in` mỗi bước forward.', timeComplexity: 'O(d_out · d_in · r) — CỰC CHẬM!', spaceComplexity: 'O(d_out · d_in)', bottleneckOrWin: 'Phá hỏng hoàn toàn lợi thế tốc độ & bộ nhớ của LoRA!' },
      { stage: 'Bước 2 — Tính Kết hợp Phải `B · (A · x)` (Optimal)', approach: 'Chiếu `x` xuống không gian ẩn `r` chiều (`h = A·x`), rồi chiếu ngược lên `d_out` (`B·h`) và nhân `alpha / r`.', timeComplexity: 'Chỉ thêm O(r·(d_in + d_out))!', spaceComplexity: 'O(r)', bottleneckOrWin: 'Nhanh hơn gấp trăm lần, và lúc deploy có thể gộp thẳng `W + (α/r)BA` đạt **ZERO latency overhead**!', isOptimal: true },
    ],
    starterCode: `function loraForward(x, W, A, B, alpha) {\n  // Tính y = W*x + (alpha / r) * B * (A * x) theo đúng thứ tự kết hợp phải!\n  \n}`,
    referenceSolution: `function loraForward(x, W, A, B, alpha) {
  const dOut = W.length;
  const dIn = x.length;
  const r = A.length;
  const scale = alpha / r;

  const base = new Array(dOut).fill(0);
  for (let i = 0; i < dOut; i++) {
    let sum = 0;
    for (let j = 0; j < dIn; j++) sum += W[i][j] * x[j];
    base[i] = sum;
  }

  const hidden = new Array(r).fill(0);
  for (let k = 0; k < r; k++) {
    let sum = 0;
    for (let j = 0; j < dIn; j++) sum += A[k][j] * x[j];
    hidden[k] = sum;
  }

  const out = new Array(dOut);
  for (let i = 0; i < dOut; i++) {
    let delta = 0;
    for (let k = 0; k < r; k++) delta += B[i][k] * hidden[k];
    out[i] = base[i] + scale * delta;
  }

  return out;
}`,
    xrayAnnotations: [
      {
        id: 'lora-1',
        startLine: 14,
        endLine: 26,
        title: 'Thứ tự Nhân Kết hợp `B · (A · x)` & Tại sao Khởi tạo `B = 0`, `A ~ Gaussian`?',
        badge: 'Bottleneck Projection',
        color: 'cyan',
        mustUnderstand: 'Hai câu hỏi kinh điển khi phỏng vấn LoRA:\n1. **Tại sao `B · (A · x)` mà không phải `(B · A) · x`?** Với `d = 4096, r = 16`: `B(Ax)` chỉ tốn `2 × 4096 × 16 = 131K` phép tính; còn `(BA)x` tốn `4096 × 4096 × 16 = 268 TRIỆU` phép tính (chậm hơn 2,000×)!\n2. **Tại sao khởi tạo `B = 0` còn `A` ngẫu nhiên?** Để ở bước training 0, **`ΔW = B·A = 0`** (không làm hỏng trọng số pre-trained gốc), đồng thời `A ≠ 0` đảm bảo gradient chảy vào `B` khác `0` ngay từ bước 1!',
        dryRunTrace: '`x=[1,2]` -> `hidden = A·x = [3]` (r=1) -> `delta = B·hidden = [6, 9]` -> nhân `alpha/r = 2` -> cộng `base`!',
        whatIsUsed: 'Vector trung gian `hidden` độ dài `r` và hệ số `scale = alpha / r`.',
        methodApplied: 'Matrix-Chain Associative Optimization.',
        whyHere: 'Hệ số `alpha / r` giữ biên độ cập nhật ổn định khi bạn thử nghiệm đổi hạng `r` (ví dụ tăng `r` từ 8 lên 32 mà không cần tune lại learning rate)!',
        pitfall: 'Khởi tạo cả `A = 0` và `B = 0` sẽ khiến gradient của CẢ HAI bằng 0 mãi mãi (dead symmetry)!',
        localComplexity: 'O(r · (d_in + d_out))',
      },
    ],
    realWorldMappings: [
      { system: 'vLLM Multi-LoRA / Predibase Lorax', whereUsed: 'SGMV Batched Adapter Serving', detail: 'Phục vụ 100 adapter fine-tune khác nhau trên cùng 1 GPU bằng cách chạy nhánh `B(Ax)` theo từng tenant.' },
    ],
    followUps: [
      { question: 'QLoRA khác gì LoRA thường?', direction: 'QLoRA lượng tử hóa trọng số đóng băng `W` xuống **4-bit NormalFloat (NF4)** + Double Quantization, chỉ giải nén lên BF16 lúc nhân -> cho phép fine-tune Llama 65B trên ĐÚNG 1 GPU 48GB!' },
    ],
    testCases: [
      { id: 'lora-t1', name: 'Tính chuẩn Wx + (alpha/r)B(Ax)', inputLabel: 'x=[1,2], W=I, A=[[1,1]], B=[[2],[3]], alpha=2', expectedLabel: '[13, 20]', verifyScript: `const y=loraForward([1,2],[[1,0],[0,1]],[[1,1]],[[2],[3]],2); return { pass: JSON.stringify(y)==='[13,20]', actual: JSON.stringify(y), expected: '[13,20]' };` },
      { id: 'lora-t2', name: 'Khi B = 0 (khởi tạo bước 0) đầu ra bằng đúng Wx', inputLabel: 'B=[[0],[0]]', expectedLabel: 'y === Wx', verifyScript: `const y=loraForward([3,4],[[2,0],[0,5]],[[1,-1]],[[0],[0]],16); return { pass: JSON.stringify(y)==='[6,20]', actual: JSON.stringify(y), expected: '[6,20]' };` },
    ],
  },
  {
    id: 'ai-adamw-optimizer',
    number: 66,
    track: 'ai-core',
    topic: 'Training & Optimization',
    title: 'AdamW Optimizer Step (Decoupled Weight Decay)',
    subtitle: 'Tự code bộ tối ưu tiêu chuẩn huấn luyện mọi LLM — hiểu Bias Correction & khác biệt Adam vs AdamW',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Google DeepMind', 'Anthropic', 'Meta AI'],
    primaryPattern: 'Adaptive Moments (`m, v`) + Bias Correction + Decoupled Weight Decay',
    techniques: ['1st Moment (Momentum `β1`)', '2nd Moment (RMS `β2`)', 'Bias Correction `1 - β^t`', 'Decoupled Weight Decay'],
    timeComplexity: 'O(P) (P = số tham số)',
    spaceComplexity: 'O(2P) optimizer states',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Cài đặt hàm `adamWStep(params, grads, state, config)` cập nhật 1 bước cho mảng tham số `params` theo thuật toán **AdamW** (`beta1=0.9, beta2=0.999, lr=1e-3, weightDecay=0.01, eps=1e-8`).\n\n**Câu hỏi phỏng vấn kinh điển**: Tại sao huấn luyện LLM dùng **AdamW** chứ KHÔNG dùng Adam + L2 Regularization? Và tại sao AdamW tốn tới **2× bộ nhớ tham số** cho Optimizer States?',
    realContext:
      'Mọi mô hình lớn (GPT, Llama, Claude, DeepSeek) đều được train bằng AdamW — hiểu rõ `2P` trạng thái `m, v` (tốn 8 byte FP32 mỗi tham số) là nền tảng để tính VRAM huấn luyện và hiểu **ZeRO / FSDP**!',
    constraints: ['Weight decay phải tách rời khỏi gradient `g` (`w ← w - lr·wd·w`)', 'Thực hiện đầy đủ Bias Correction cho cả `mHat` và `vHat`'],
    examples: [
      { input: 'params=[1.0], grads=[0.5], t=1', output: 'params giảm đúng công thức decoupled decay + adaptive step', explanation: 'Ở bước t=1, `1 - β1^1 = 0.1` bù lại việc khởi tạo `m=0, v=0`.' },
    ],
    signals: [
      { trigger: 'Cần hội tụ nhanh trên hàng tỷ tham số có độ lớn gradient khác nhau giữa các tầng', meaning: 'Tự động điều chỉnh tốc độ học riêng cho từng tham số dựa trên phương sai gradient `v_t` + quán tính `m_t`!', leadsTo: 'Cập nhật `m`, `v` -> Bias Correction -> Trừ Decoupled Weight Decay -> Trừ `lr * mHat / (√vHat + eps)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Adam + L2 (`g = g + wd * w`) (LỖI CỐ HỮU!)', approach: 'Cộng L2 vào gradient rồi đưa vào mẫu số `√vHat`.', timeComplexity: 'O(P)', spaceComplexity: 'O(2P)', bottleneckOrWin: 'Weight decay bị chia cho `√vHat` nên các tham số có gradient lớn lại bị phạt L2 ít đi -> mất tác dụng chính quy hóa!' },
      { stage: 'Bước 2 — AdamW (Decoupled Weight Decay) (Optimal)', approach: 'Áp dụng weight decay trực tiếp lên `params[i] -= lr * wd * params[i]` hoàn toàn độc lập với `m` và `v`!', timeComplexity: 'O(P)', spaceComplexity: 'O(2P)', bottleneckOrWin: 'Chuẩn vàng để train mọi Transformer hiện đại!', isOptimal: true },
    ],
    starterCode: `function adamWStep(params, grads, state, { lr = 1e-3, beta1 = 0.9, beta2 = 0.999, eps = 1e-8, weightDecay = 0.01 } = {}) {\n  // state = { t, m, v }; trả về { params, state } mới\n  \n}`,
    referenceSolution: `function adamWStep(params, grads, state, {
  lr = 1e-3,
  beta1 = 0.9,
  beta2 = 0.999,
  eps = 1e-8,
  weightDecay = 0.01,
} = {}) {
  const n = params.length;
  const t = (state?.t ?? 0) + 1;
  const m = state?.m ? [...state.m] : new Array(n).fill(0);
  const v = state?.v ? [...state.v] : new Array(n).fill(0);
  const nextParams = [...params];

  const bc1 = 1 - Math.pow(beta1, t);
  const bc2 = 1 - Math.pow(beta2, t);

  for (let i = 0; i < n; i++) {
    const g = grads[i];
    m[i] = beta1 * m[i] + (1 - beta1) * g;
    v[i] = beta2 * v[i] + (1 - beta2) * g * g;

    const mHat = m[i] / bc1;
    const vHat = v[i] / bc2;

    nextParams[i] -= lr * weightDecay * nextParams[i];
    nextParams[i] -= lr * (mHat / (Math.sqrt(vHat) + eps));
  }

  return { params: nextParams, state: { t, m, v } };
}`,
    xrayAnnotations: [
      {
        id: 'aw-1',
        startLine: 14,
        endLine: 23,
        title: 'Tại sao Phải Có Bias Correction (`bc1 = 1 - β1^t`, `bc2 = 1 - β2^t`)?',
        badge: 'Bias Correction',
        color: 'cyan',
        mustUnderstand: 'Vì ta khởi tạo `m = 0` và `v = 0`, ở bước `t = 1` ta có `m_1 = 0.1·g` và `v_1 = 0.001·g²` — bị kéo lệch nặng về `0`! Chia cho `1 - β1^1 = 0.1` và `1 - β2^1 = 0.001` khôi phục đúng kỳ vọng không chệch `mHat = g`, `vHat = g²`! Khi `t` lớn (`t > 1000`), `β^t -> 0` nên `bc -> 1` tự biến mất!',
        dryRunTrace: 'Bước `t=1, g=0.5`: `m=0.05`, `mHat = 0.05/0.1 = 0.5`; `v=0.00025`, `vHat = 0.25` -> `mHat/√vHat = 1.0`!',
        whatIsUsed: 'EMA bậc 1 `m`, EMA bậc 2 `v`, và 2 hệ số hiệu chỉnh `bc1, bc2`.',
        methodApplied: 'Exponential Moving Average with Zero-Init Debiasing.',
        whyHere: 'Không có Bias Correction thì các bước train đầu tiên sẽ nhảy bước sai lệch hoàn toàn.',
        pitfall: 'Dùng `t = 0` làm số mũ `Math.pow(beta1, 0) = 1` -> `1 - 1 = 0` -> chia cho `0` ra `NaN` ngay lập tức! Bắt buộc tăng `t` bắt đầu từ `1`!',
        localComplexity: 'O(P)',
      },
      {
        id: 'aw-2',
        startLine: 25,
        endLine: 26,
        title: 'Điểm Khác biệt Sống còn của AdamW: Decoupled Weight Decay!',
        badge: 'Decoupled Decay',
        color: 'amber',
        mustUnderstand: 'Trong **AdamW** (Loshchilov & Hutter, 2019), `lr * weightDecay * w` được trừ **THẲNG vào trọng số `nextParams[i]`** chứ KHÔNG cộng vào `g` trước khi tính `m` và `v`! Nhờ đó mọi trọng số chịu cùng một tỷ lệ co rút đều đặn bất kể độ lớn gradient của nó.',
        dryRunTrace: 'Ngay cả khi `grad = 0`, AdamW vẫn nhẹ nhàng kéo trọng số về `0` một lượng `lr * wd * w`.',
        whatIsUsed: '`nextParams[i] -= lr * weightDecay * nextParams[i]` tách rời khỏi `g`.',
        methodApplied: 'Decoupled Regularization.',
        whyHere: 'Nhớ tính RAM huấn luyện: 1 tham số BF16 (2B) + Grad (2B) + AdamW FP32 master weights (4B) + `m` (4B) + `v` (4B) = **16 Bytes/param** (Llama 7B cần tối thiểu 112GB VRAM chỉ cho weights+grads+optimizer)!',
        pitfall: 'Cộng `wd * params[i]` vào `g` ở dòng 18 sẽ biến AdamW quay lại thành Adam+L2 sai yêu cầu!',
        localComplexity: 'O(1) mỗi tham số',
      },
    ],
    realWorldMappings: [
      { system: 'PyTorch `AdamW` / DeepSpeed ZeRO-1', whereUsed: 'Optimizer State Sharding', detail: 'ZeRO-1 chia nhỏ chính 2 mảng `m` và `v` khổng lồ này ra N GPU để giảm 4× VRAM!' },
    ],
    followUps: [
      { question: '8-bit Adam (bitsandbytes) hoặc Adafactor giảm bộ nhớ optimizer thế nào?', direction: '8-bit Adam lượng tử hóa `m` và `v` từ FP32 (32-bit) xuống 8-bit dynamic blockwise -> cắt giảm 75% VRAM optimizer!' },
    ],
    testCases: [
      { id: 'aw-t1', name: 'Bước t=1 chính xác Bias Correction + Decoupled Decay', inputLabel: 'w=[2.0], g=[0.5], lr=0.1, wd=0.1', expectedLabel: 'w ≈ 2 - 0.02 - 0.1 = 1.88', verifyScript: `const r=adamWStep([2.0],[0.5],null,{lr:0.1,weightDecay:0.1}); const ok=r.state.t===1 && Math.abs(r.params[0]-1.88)<1e-3; return { pass: ok, actual: JSON.stringify({t:r.state.t, w:+r.params[0].toFixed(4)}), expected: 't=1, w≈1.88' };` },
    ],
  },
  {
    id: 'ai-bm25-scorer',
    number: 67,
    track: 'ai-core',
    topic: 'Search & RAG Core',
    title: 'BM25 Lexical Scoring Engine',
    subtitle: 'Tự code thuật toán tìm kiếm từ khóa mạnh nhất (Elasticsearch / Hybrid RAG) với TF Saturation & Length Norm',
    difficulty: 'Medium',
    companies: ['Elasticsearch', 'OpenAI', 'Cohere', 'Google'],
    primaryPattern: 'Probabilistic Lexical Retrieval (IDF × Saturated TF × Length Norm)',
    techniques: ['Smoothed IDF', 'TF Saturation Parameter `k1`', 'Document Length Penalty `b`'],
    timeComplexity: 'O(|Q| · N)',
    spaceComplexity: 'O(Vocab + Corpus)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Tại sao Vector Search thuần thường **THUA** khi người dùng tìm mã lỗi `ERR_504_GATEWAY`, tên riêng hiếm hoặc mã SKU? Vì Embedding làm mờ khớp chính xác! Do đó mọi hệ thống RAG production đều dùng **Hybrid Search (BM25 + Vector)**!\n\nHãy cài đặt `bm25Search(docs, queryTokens, { k1 = 1.5, b = 0.75 })` (mỗi doc là mảng token) trả về điểm BM25 cho từng tài liệu theo công thức chuẩn Okapi BM25:\n`IDF(q) = ln((N - df + 0.5) / (df + 0.5) + 1)`\n`score(D, q) = IDF(q) · (tf · (k1 + 1)) / (tf + k1 · (1 - b + b · |D| / avgdl))`',
    realContext:
      'BM25 là thuật toán chấm điểm mặc định của **Elasticsearch, OpenSearch, Lucene và Weaviate Hybrid Search**!',
    constraints: ['Xử lý từ khóa không có trong corpus (`df = 0`)', 'Xử lý tài liệu rỗng không chia cho 0'],
    examples: [
      { input: 'docs=[["redis","cache"],["redis","redis","redis","lua","script","long","doc"]], query=["redis"]', output: 'Tài liệu ngắn chứa "redis" có thể đạt điểm cao hơn nhờ Length Norm `b` và TF bão hòa `k1`!', explanation: 'Khác với TF-IDF tuyến tính, lặp 100 lần chữ "redis" không tăng điểm gấp 100 lần.' },
    ],
    signals: [
      { trigger: 'Chấm điểm tìm kiếm văn bản chính xác nhưng chống spam lặp từ & chống thiên vị văn bản quá dài', meaning: 'TF-IDF cổ điển bị lỗi lặp từ tuyến tính và không chuẩn hóa độ dài tài liệu -> BM25 thêm `k1` (bão hòa TF) và `b` (chuẩn hóa `|D|/avgdl`)!', leadsTo: 'Tính `avgdl` + `df` toàn cục -> cộng dồn công thức BM25 cho từng query token' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Đếm tần suất từ thuần (TF-IDF)', approach: 'Nhân `tf * idf` tuyến tính.', timeComplexity: 'O(|Q|·N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Một văn bản spam 50 lần từ `"iphone"` sẽ thắng mọi bài review chất lượng.' },
      { stage: 'Bước 2 — Okapi BM25 với `k1` & `b` (Optimal)', approach: 'Hàm tiệm cận `tf*(k1+1)/(tf + ...)` chặn trần đóng góp của 1 từ khóa, kết hợp `1 - b + b*(len/avgdl)` phạt văn bản dài loãng.', timeComplexity: 'O(|Q|·N)', spaceComplexity: 'O(Vocab)', bottleneckOrWin: 'Chuẩn công nghiệp cho nhánh Lexical trong Hybrid RAG!', isOptimal: true },
    ],
    starterCode: `function bm25Scores(docs, queryTokens, { k1 = 1.5, b = 0.75 } = {}) {\n  // Trả về mảng điểm BM25 tương ứng từng tài liệu trong docs\n  \n}`,
    referenceSolution: `function bm25Scores(docs, queryTokens, { k1 = 1.5, b = 0.75 } = {}) {
  const N = docs.length;
  if (N === 0) return [];

  const totalLen = docs.reduce((acc, d) => acc + d.length, 0);
  const avgdl = totalLen / N || 1;

  const docTermFreqs = docs.map((doc) => {
    const tf = new Map();
    for (const tok of doc) tf.set(tok, (tf.get(tok) ?? 0) + 1);
    return tf;
  });

  const df = new Map();
  for (const tf of docTermFreqs) {
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) ?? 0) + 1);
    }
  }

  return docs.map((doc, idx) => {
    let score = 0;
    const tfMap = docTermFreqs[idx];
    const lenNorm = 1 - b + b * (doc.length / avgdl);

    for (const q of queryTokens) {
      const f = tfMap.get(q) ?? 0;
      if (f === 0) continue;
      const nq = df.get(q) ?? 0;
      const idf = Math.log((N - nq + 0.5) / (nq + 0.5) + 1);
      score += idf * ((f * (k1 + 1)) / (f + k1 * lenNorm));
    }
    return score;
  });
}`,
    xrayAnnotations: [
      {
        id: 'bm-1',
        startLine: 14,
        endLine: 19,
        title: 'Đếm Document Frequency (`df`) Chính xác Bằng `tf.keys()` (Mỗi Doc Chỉ Tính 1 Lần!)',
        badge: 'Document Frequency',
        color: 'cyan',
        mustUnderstand: '`df(t)` là **số tài liệu chứa từ `t`** (KHÔNG phải tổng số lần xuất hiện của `t` trong cả corpus!). Duyệt qua `tf.keys()` của mỗi tài liệu đảm bảo một từ lặp 50 lần trong 1 doc vẫn chỉ đóng góp `+1` vào `df`!',
        dryRunTrace: '2 doc đều chứa `"redis"` -> `df("redis") = 2`, dù doc 2 lặp 3 lần.',
        whatIsUsed: '`for (const term of tf.keys())` cập nhật `df` Map.',
        methodApplied: 'Inverted Document Frequency Precomputation.',
        whyHere: 'Giữ cho `N - df >= 0` luôn đúng và công thức `+ 1` bên trong `Math.log(...)` đảm bảo `IDF` không bao giờ âm!',
        pitfall: 'Đếm tổng tần suất thay vì số tài liệu sẽ làm `nq > N` -> `Math.log(số âm) = NaN`!',
        localComplexity: 'O(Tổng số token)',
      },
      {
        id: 'bm-2',
        startLine: 24,
        endLine: 32,
        title: 'Hiểu Trực giác 2 Siêu tham số `k1` (Bão hòa) và `b` (Phạt độ dài)',
        badge: 'k1 Saturation + b Norm',
        color: 'amber',
        mustUnderstand: 'Hãy nhớ ý nghĩa vật lý của 2 tham số khi interviewer hỏi:\n- **`k1` (mặc định 1.2–1.5)**: Kiểm soát độ bão hòa TF. Khi `f -> ∞`, phân số `(f*(k1+1))/(f+k1*...)` chạm trần ở `k1 + 1` -> chống spam nhồi từ khóa!\n- **`b ∈ [0, 1]` (mặc định 0.75)**: Kiểm soát mức phạt tài liệu dài hơn `avgdl`. `b = 0` tắt chuẩn hóa độ dài; `b = 1` phạt tỷ lệ thuận hoàn toàn!',
        dryRunTrace: 'Từ khóa hiếm (`df=1` trong `N=100`) có `IDF ≈ 4.6`, còn stopword (`df=90`) có `IDF ≈ 0.1` -> tự động ưu tiên từ đặc trưng!',
        whatIsUsed: '`lenNorm = 1 - b + b * (doc.length / avgdl)` và `idf * (f*(k1+1)) / (f + k1*lenNorm)`.',
        methodApplied: 'Okapi BM25 Lucene Formula.',
        whyHere: 'Kết hợp với Vector Search qua bài #68 RRF tạo thành chuẩn vàng Hybrid RAG!',
        pitfall: 'Bỏ quên `+ 1` trong `Math.log((N - nq + 0.5)/(nq + 0.5) + 1)` sẽ cho IDF âm khi một từ xuất hiện ở >50% số tài liệu!',
        localComplexity: 'O(|Q| · N)',
      },
    ],
    realWorldMappings: [
      { system: 'Elasticsearch / Qdrant / Weaviate', whereUsed: 'Sparse Lexical Branch in Hybrid RAG', detail: 'Bắt chính xác mã lỗi, tên hàm, mã đơn hàng mà Dense Embedding dễ bỏ sót.' },
    ],
    followUps: [
      { question: 'Trong hệ thống thực có 10 triệu tài liệu, có duyệt hết `docs` như trên không?', direction: 'KHÔNG! Dùng **Inverted Index** (`term -> posting list [(docId, tf)]`) + thuật toán **Block-Max WAND** để bỏ qua 99% tài liệu không có khả năng lọt Top-K!' },
    ],
    testCases: [
      { id: 'bm-t1', name: 'Ưu tiên từ hiếm hơn từ phổ biến & phạt doc quá dài', inputLabel: '3 docs với từ khóa hiếm "k8s"', expectedLabel: 'doc chứa "k8s" ngắn nhất điểm cao nhất', verifyScript: `const docs=[['the','guide','to','k8s'],['the','guide','to','docker','and','many','extra','words','k8s'],['the','guide','to','sql']]; const s=bm25Scores(docs,['the','k8s']); return { pass: s[0]>s[1] && s[1]>s[2] && s[2]>0, actual: s.map(x=>+x.toFixed(3)).join(','), expected: 's[0] > s[1] > s[2] > 0' };` },
    ],
  },
  {
    id: 'ai-rrf-hybrid-fusion',
    number: 68,
    track: 'ai-core',
    topic: 'Search & RAG Core',
    title: 'Reciprocal Rank Fusion (RRF) for Hybrid Search',
    subtitle: 'Trộn kết quả BM25 + Vector Search KHÔNG cần chuẩn hóa điểm số bằng công thức `Σ 1/(k + rank)`',
    difficulty: 'Easy',
    companies: ['OpenAI', 'Cohere', 'Elasticsearch', 'Anthropic'],
    primaryPattern: 'Rank-Based Score-Free Multi-Retriever Fusion',
    techniques: ['Scale-Invariant Rank Fusion', 'Smoothing Constant `k = 60`', 'Multi-List Hash Aggregation'],
    timeComplexity: 'O(M · L + U log U)',
    spaceComplexity: 'O(U)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Điểm BM25 nằm trong `[0, 35]`, còn điểm Cosine Vector nằm trong `[-1, 1]` -> bạn **KHÔNG thể cộng trực tiếp** hai con số lệch thang đo này!\n\nViết hàm `reciprocalRankFusion(rankedLists, k = 60)` nhận mảng nhiều danh sách kết quả (mỗi danh sách là mảng `docId` đã xếp từ cao xuống thấp) và trả về mảng `[{ id, score }]` xếp giảm dần theo `RRF(d) = Σ 1 / (k + rank_i(d))` (với `rank` bắt đầu từ `1`)!',
    realContext:
      'RRF (Cormack et al., 2009) là phương pháp mặc định trong **Azure AI Search, OpenSearch, PostgreSQL pgvector+FTS và LangChain/LlamaIndex Hybrid RAG** vì không cần huấn luyện trọng số và cực kỳ bền vững!',
    constraints: ['`rank` 1-indexed (`rank = index + 1`)', 'Tài liệu xuất hiện ở CẢ 2 danh sách sẽ được cộng dồn điểm mạnh mẽ!'],
    examples: [
      { input: 'bm25=["d1","d2","d3"], vector=["d2","d4","d1"], k=60', output: 'd2 đứng #1 (1/62 + 1/61), d1 đứng #2 (1/61 + 1/63)', explanation: 'd2 vừa xếp #2 ở BM25 vừa #1 ở Vector nên vượt lên dẫn đầu!' },
    ],
    signals: [
      { trigger: 'Kết hợp 2 hoặc nhiều bộ tìm kiếm có thang điểm không tương thích (BM25 + Dense Vector + Graph)', meaning: 'Bỏ qua giá trị điểm số thô, chỉ dùng **thứ hạng (rank)** thông qua hàm nghịch đảo giảm mượt `1 / (k + rank)`!', leadsTo: 'Map<docId, totalScore> cộng `1 / (k + index + 1)` qua mọi danh sách -> Sort giảm dần' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Min-Max Normalize rồi cộng `0.5*bm25 + 0.5*vec`', approach: 'Ép điểm về `[0, 1]` rồi trộn tuyến tính.', timeComplexity: 'O(L)', spaceComplexity: 'O(U)', bottleneckOrWin: 'Cực kỳ nhạy cảm với outlier (chỉ 1 tài liệu BM25 đột biến = 50 làm nén sạch 99 tài liệu còn lại về `0.05`!).' },
      { stage: 'Bước 2 — Reciprocal Rank Fusion `Σ 1/(60 + rank)` (Optimal)', approach: 'Chỉ dùng thứ hạng 1-indexed với hằng số làm mịn `k = 60`.', timeComplexity: 'O(M·L + U log U)', spaceComplexity: 'O(U)', bottleneckOrWin: 'Miễn nhiễm 100% với outlier thang điểm, thưởng mạnh cho tài liệu đồng thuận ở nhiều retriever!', isOptimal: true },
    ],
    starterCode: `function reciprocalRankFusion(rankedLists, k = 60) {\n  // Trả về [{ id, score }] sắp xếp giảm dần theo score\n  \n}`,
    referenceSolution: `function reciprocalRankFusion(rankedLists, k = 60) {
  const scores = new Map();

  for (const list of rankedLists) {
    for (let i = 0; i < list.length; i++) {
      const id = list[i];
      const rank = i + 1;
      scores.set(id, (scores.get(id) ?? 0) + 1 / (k + rank));
    }
  }

  return Array.from(scores.entries())
    .map(([id, score]) => ({ id, score }))
    .sort((a, b) => b.score - a.score || String(a.id).localeCompare(String(b.id)));
}`,
    xrayAnnotations: [
      {
        id: 'rrf-1',
        startLine: 4,
        endLine: 10,
        title: 'Tại sao Hằng số Làm mịn `k = 60` Lại Quan trọng?',
        badge: 'Smoothing Constant k=60',
        color: 'cyan',
        mustUnderstand: 'Nếu `k = 0`, hạng #1 (`1/1 = 1.0`) sẽ áp đảo hạng #2 (`1/2 = 0.5`) gấp đôi -> một hệ thống lẻ xếp nhầm 1 tài liệu lên #1 sẽ thắng luôn tài liệu đứng #2 ở cả 2 hệ thống! Với `k = 60`: hạng #1 (`1/61 = 0.0164`) chỉ nhỉnh hơn hạng #2 (`1/62 = 0.0161`) một chút, nên **sự đồng thuận giữa BM25 và Vector** được thưởng áp đảo (`0.0322` >> `0.0164`)!',
        dryRunTrace: 'd2 (`#2` BM25 + `#1` Vec) = `1/62 + 1/61 = 0.03252`; d4 (`#2` Vec thôi) = `0.01613` -> d2 gấp đôi điểm!',
        whatIsUsed: '`scores.set(id, (scores.get(id) ?? 0) + 1 / (k + i + 1))`.',
        methodApplied: 'Consensus-Favoring Rank Aggregation.',
        whyHere: 'Trong thực tế, ta chạy RRF gom Top-50 từ BM25 + Top-50 từ Vector -> lấy Top-20 đưa vào **Cross-Encoder Reranker** chọn ra Top-5 cuối cùng cho LLM!',
        pitfall: 'Quên `+ 1` (dùng 0-indexed) hoặc để 1 danh sách chứa trùng lặp cùng `docId` sẽ cộng điểm 2 lần!',
        localComplexity: 'O(M · L)',
      },
    ],
    realWorldMappings: [
      { system: 'Anthropic Contextual Retrieval / Elastic Hybrid Search', whereUsed: 'Dense + Sparse Retrieval Fusion', detail: 'Anthropic công bố kết hợp Contextual BM25 + Contextual Embeddings qua RRF giảm tới **49% tỷ lệ retrieval failure**!' },
    ],
    followUps: [
      { question: 'Sau RRF, tại sao các hệ thống RAG chuẩn vẫn thêm một tầng **Cross-Encoder Reranker** (như Cohere Rerank / BGE-Reranker)?', direction: 'Bi-Encoder nén câu hỏi và tài liệu riêng rẽ nên mất tương tác từng từ; Cross-Encoder cho câu hỏi & tài liệu chạy chung qua Self-Attention trên Top-20 ứng viên nên chính xác vượt trội mà chỉ tốn ~30ms!' },
    ],
    testCases: [
      { id: 'rrf-t1', name: 'Thưởng tài liệu đồng thuận ở cả 2 retriever', inputLabel: 'bm25=[d1,d2,d3], vec=[d2,d4,d1]', expectedLabel: 'd2 đứng #1, d1 đứng #2', verifyScript: `const res=reciprocalRankFusion([['d1','d2','d3'],['d2','d4','d1']], 60); return { pass: res[0].id==='d2' && res[1].id==='d1' && res.length===4, actual: res.map(x=>x.id).join(','), expected: 'd2,d1,d4,d3' };` },
    ],
  },
  {
    id: 'ai-retrieval-metrics-ndcg',
    number: 69,
    track: 'ai-core',
    topic: 'AI Evals & Ranking Metrics',
    title: 'RAG Ranking Metrics: Recall@K, MRR & NDCG@K',
    subtitle: 'Tự code bộ đo chất lượng hệ thống Retrieval & RecSys (DCG / IDCG Discounted Gain)',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'OpenAI', 'Airbnb'],
    primaryPattern: 'Position-Discounted Ranking Evaluation (MRR & NDCG@K)',
    techniques: ['Recall@K Coverage', 'Mean Reciprocal Rank (1/rank)', 'Log2 Discount `DCG / IDCG`'],
    timeComplexity: 'O(K log K)',
    spaceComplexity: 'O(K)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Bạn xây xong RAG hay hệ thống gợi ý — làm sao **đo lường khoa học** rằng thay đổi Chunking/Embedding thực sự làm hệ thống tốt hơn? Hãy cài đặt `evaluateRetrieval(retrievedIds, relevanceMap, k)` trả về `{ recallAtK, mrr, ndcgAtK }`:\n- `relevanceMap`: object `{ docId: grade }` (grade = 0 là không liên quan, >= 1 là mức độ liên quan 1, 2, 3...).\n- `recallAtK`: (số doc có `grade > 0` trong Top-K) / (tổng số doc có `grade > 0` trong `relevanceMap`).\n- `mrr`: `1 / rank` của tài liệu liên quan (`grade > 0`) **ĐẦU TIÊN** trong Top-K (`0` nếu không có).\n- `ndcgAtK = DCG@K / IDCG@K` với `DCG@K = Σ_{i=1..K} (2^{rel_i} - 1) / log2(i + 1)`.',
    realContext:
      'Đây là bộ 3 chỉ số sống còn trong mọi hệ thống **Search, RAG Evaluation (RAGAS/Braintrust) và Recommendation Systems** — không đo được NDCG/Recall@K thì mọi cải tiến RAG chỉ là đoán mò!',
    constraints: ['Trả `0` nếu `IDCG === 0` (không có tài liệu liên quan nào)', 'Dùng công thức Exponential Gain `(2^rel - 1) / Math.log2(rank + 1)`'],
    examples: [
      { input: 'retrieved=["d1","d2","d3"], rel={d1:3, d2:0, d3:2}, k=3', output: 'recall=1.0, mrr=1.0, ndcg≈0.946', explanation: 'Thứ tự lý tưởng là [3, 2, 0]; thực tế [3, 0, 2] bị phạt nhẹ do đẩy grade 2 xuống hạng 3.' },
    ],
    signals: [
      { trigger: 'Đánh giá thứ tự xếp hạng khi **vị trí #1 quan trọng hơn nhiều so với vị trí #5** và mức độ liên quan có nhiều bậc (0, 1, 2, 3)', meaning: 'Recall@K bỏ qua thứ tự; MRR chỉ quan tâm kết quả đúng đầu tiên; **NDCG@K** đo chính xác cả thứ tự lẫn thang điểm đa bậc!', leadsTo: 'Tính `DCG` trên thứ tự thực tế chia cho `IDCG` trên thứ tự `grades` sắp giảm dần lý tưởng' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Chỉ đo Recall@K', approach: 'Đếm có bao nhiêu tài liệu đúng lọt vào Top-K.', timeComplexity: 'O(K)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Không phân biệt được tài liệu đúng nằm ở vị trí #1 hay bị chôn ở vị trí #10 (hiện tượng Lost-in-the-Middle của LLM)!' },
      { stage: 'Bước 2 — Bộ 3 Recall@K + MRR + NDCG@K (Optimal)', approach: 'Dùng giảm giá logarit `1 / log2(i + 1)` để thưởng mạnh hạng đầu và chuẩn hóa về `[0, 1]` bằng `IDCG` (thứ tự hoàn hảo).', timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Bộ thước đo chuẩn khoa học cho mọi AI Engineer!', isOptimal: true },
    ],
    starterCode: `function evaluateRetrieval(retrievedIds, relevanceMap, k) {\n  // Trả về { recallAtK, mrr, ndcgAtK }\n  \n}`,
    referenceSolution: `function evaluateRetrieval(retrievedIds, relevanceMap, k) {
  const topK = retrievedIds.slice(0, k);
  const allRelevantGrades = Object.values(relevanceMap).filter((g) => g > 0);
  const totalRelevant = allRelevantGrades.length;

  let hits = 0;
  let mrr = 0;
  let dcg = 0;

  for (let i = 0; i < topK.length; i++) {
    const rel = relevanceMap[topK[i]] ?? 0;
    if (rel > 0) {
      hits++;
      if (mrr === 0) mrr = 1 / (i + 1);
      dcg += (Math.pow(2, rel) - 1) / Math.log2(i + 2);
    }
  }

  const idealGrades = [...allRelevantGrades].sort((a, b) => b - a).slice(0, k);
  let idcg = 0;
  for (let i = 0; i < idealGrades.length; i++) {
    idcg += (Math.pow(2, idealGrades[i]) - 1) / Math.log2(i + 2);
  }

  return {
    recallAtK: totalRelevant === 0 ? 0 : hits / totalRelevant,
    mrr,
    ndcgAtK: idcg === 0 ? 0 : dcg / idcg,
  };
}`,
    xrayAnnotations: [
      {
        id: 'ndcg-1',
        startLine: 10,
        endLine: 17,
        title: 'Chiết khấu Logarit `Math.log2(i + 2)` & Lợi ích Lũy thừa `2^rel - 1`',
        badge: 'DCG Discount Formula',
        color: 'cyan',
        mustUnderstand: 'Chú ý chỉ số `i` bắt đầu từ `0` nên vị trí `rank = i + 1` -> mẫu số `log2(rank + 1) = Math.log2(i + 2)`! Tại hạng #1 (`i = 0`), `log2(2) = 1.0` (giữ 100% điểm); hạng #2 (`i = 1`), chia `log2(3) = 1.585`; hạng #3 chia `2.0`. Tử số `2^rel - 1` thưởng cực mạnh cho tài liệu cực kỳ liên quan (`rel = 3 -> 7 điểm` vs `rel = 1 -> 1 điểm`)!',
        dryRunTrace: 'Hạng 1 (`rel=3`): `7 / log2(2) = 7`; Hạng 3 (`rel=2`): `3 / log2(4) = 1.5` -> `DCG = 8.5`.',
        whatIsUsed: '`(Math.pow(2, rel) - 1) / Math.log2(i + 2)`.',
        methodApplied: 'Exponential Gain with Logarithmic Position Discount.',
        whyHere: 'Phản ánh chính xác hành vi người dùng & hiện tượng chú ý mạnh phần đầu context của LLM.',
        pitfall: 'Viết `Math.log2(i + 1)` sẽ bị chia cho `log2(1) = 0 -> Infinity` ngay ở phần tử đầu tiên `i = 0`!',
        localComplexity: 'O(K)',
      },
      {
        id: 'ndcg-2',
        startLine: 19,
        endLine: 29,
        title: 'Chuẩn hóa bằng `IDCG@K` (So với Bảng Xếp hạng Hoàn hảo) -> Thang `[0, 1]`',
        badge: 'Ideal DCG Normalization',
        color: 'emerald',
        mustUnderstand: 'Tại sao không dùng raw `DCG`? Vì truy vấn A có 10 tài liệu đúng sẽ có `DCG = 25`, còn truy vấn B chỉ có 1 tài liệu đúng sẽ có `DCG = 1` — không thể tính trung bình công bằng giữa các truy vấn! Chia cho `IDCG` (xếp các `grade` tốt nhất lên đầu) đưa MỌI truy vấn về chung thang `[0, 1]` (`1.0` = xếp hạng hoàn hảo)!',
        dryRunTrace: 'Lý tưởng `[3, 2]`: `IDCG = 7/1 + 3/1.585 = 8.893` -> `NDCG = 8.5 / 8.893 = 0.9558`!',
        whatIsUsed: 'Sort giảm dần `allRelevantGrades` lấy Top-K tính `idcg`, chặn `idcg === 0`.',
        methodApplied: 'Query-Normalized Ranking Evaluation.',
        whyHere: 'Cho phép tính trung bình Mean NDCG@K trên toàn bộ bộ Eval 1,000 câu hỏi!',
        pitfall: 'Quên `.slice(0, k)` khi tính `idealGrades` sẽ làm `IDCG` tính thừa cả phần ngoài Top-K!',
        localComplexity: 'O(M log M)',
      },
    ],
    realWorldMappings: [
      { system: 'Google Search / Airbnb Ranking / RAGAS', whereUsed: 'Offline Retrieval Benchmarking', detail: 'Mỗi PR thay đổi Embedding/Chunking/Reranker đều bị chặn CI nếu `Mean NDCG@5` giảm quá 1%.' },
    ],
    followUps: [
      { question: 'Khi xây RAG, nếu Recall@10 thấp vs Recall@10 cao nhưng câu trả lời LLM vẫn sai, bạn sửa tầng nào?', direction: 'Recall@10 thấp -> sửa tầng **Retrieval** (Chunking, Hybrid BM25+Vector, Query Rewriting). Recall@10 cao nhưng câu trả lời sai -> sửa tầng **Reranker / Prompt Grounding / LLM Model**!' },
    ],
    testCases: [
      { id: 'ndcg-t1', name: 'Tính chuẩn Recall@K, MRR và NDCG@K', inputLabel: 'retrieved=[d1,d2,d3], rel={d1:3,d3:2}, k=3', expectedLabel: 'recall=1, mrr=1, ndcg≈0.9558', verifyScript: `const r=evaluateRetrieval(['d1','d2','d3'],{d1:3,d2:0,d3:2},3); const ok=r.recallAtK===1 && r.mrr===1 && Math.abs(r.ndcgAtK-0.9558)<1e-3; return { pass: ok, actual: JSON.stringify({rec:r.recallAtK,mrr:r.mrr,ndcg:+r.ndcgAtK.toFixed(4)}), expected: 'rec=1, mrr=1, ndcg≈0.9558' };` },
      { id: 'ndcg-t2', name: 'Thứ tự hoàn hảo đạt NDCG = 1.0 & MRR khi hit ở vị trí 2 = 0.5', inputLabel: 'perfect vs shifted', expectedLabel: 'ndcg=1.0 và mrr=0.5', hidden: true, verifyScript: `const r1=evaluateRetrieval(['a','b'],{a:3,b:1},2); const r2=evaluateRetrieval(['x','a'],{a:1},2); return { pass: Math.abs(r1.ndcgAtK-1)<1e-6 && r2.mrr===0.5, actual: JSON.stringify({ndcg1:r1.ndcgAtK, mrr2:r2.mrr}), expected: 'ndcg1=1, mrr2=0.5' };` },
    ],
  },
  {
    id: 'ai-f1-roc-auc',
    number: 70,
    track: 'ai-core',
    topic: 'AI Evals & Ranking Metrics',
    title: 'Precision, Recall, F1 & Exact ROC-AUC',
    subtitle: 'Đánh giá mô hình phân loại trên dữ liệu mất cân bằng (Fraud/Safety) không bị lừa bởi Accuracy',
    difficulty: 'Medium',
    companies: ['Stripe', 'Meta', 'Google', 'Grab'],
    primaryPattern: 'Confusion Matrix Metrics + Threshold-Free ROC-AUC (Pairwise / Rank Interpretation)',
    techniques: ['TP / FP / FN Counting', 'Harmonic Mean F1', 'Mann-Whitney U / Pairwise Concordance ROC-AUC'],
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Trong phát hiện gian lận (0.1% giao dịch là gian lận), một mô hình ngốc nghếch luôn đoán `"an toàn"` đạt ngay **99.9% Accuracy** nhưng hoàn toàn vô dụng!\n\nHãy cài đặt `classificationMetrics(yTrue, yScores, threshold = 0.5)` trả về `{ precision, recall, f1, rocAuc }`:\n- `yTrue`: mảng `0 | 1`, `yScores`: xác suất dự đoán `[0..1]`.\n- Tính `precision`, `recall`, `f1` tại `threshold` (trả `0` nếu mẫu = `0`).\n- Tính **`rocAuc` chính xác** theo định nghĩa xác suất: *xác suất mô hình chấm điểm một mẫu dương (`y=1`) cao hơn một mẫu âm (`y=0`)* (nếu hòa điểm tính `0.5`)!',
    realContext:
      'ROC-AUC và PR-AUC (F1) là 2 thước đo bắt buộc cho mọi bài toán phân loại rủi ro: Fraud Detection, Prompt Injection Classifier, Spam/Safety Moderation và Medical AI!',
    constraints: ['Xử lý chính xác trường hợp 2 mẫu dương và âm có cùng `score` (tính `0.5` điểm hòa!)', 'An toàn chia 0 khi không có TP'],
    examples: [
      { input: 'yTrue=[0,0,1,1], yScores=[0.1,0.4,0.35,0.8], threshold=0.5', output: 'precision=1.0, recall=0.5, f1=0.6667, rocAuc=0.75', explanation: 'Trong 4 cặp (pos, neg): 3 cặp pos > neg và 1 cặp (0.35 < 0.4) sai -> AUC = 3/4 = 0.75!' },
    ],
    signals: [
      { trigger: 'Đo chất lượng xếp hạng xác suất ĐỘC LẬP với ngưỡng `threshold` (Threshold-Free)', meaning: 'Định nghĩa trực quan nhất của **ROC-AUC** = `P(score(pos) > score(neg)) + 0.5 · P(score(pos) === score(neg))` (tương đương 100% diện tích dưới đường cong TPR/FPR)!', leadsTo: 'Tính TP/FP/FN cho F1 + Quét xếp hạng (hoặc cặp dương-âm) tính Exact ROC-AUC' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng trung bình cộng `(Precision + Recall) / 2`', approach: 'Lấy trung bình cộng thay vì F1.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'SAI! Mô hình đoán tất cả là 1 có Recall=1.0, Precision=0.01 -> trung bình cộng = 0.505 trông có vẻ cao, còn Harmonic Mean F1 kéo thẳng xuống `0.0198`!' },
      { stage: 'Bước 2 — Harmonic Mean F1 + Tie-Aware Rank ROC-AUC (Optimal)', approach: 'Dùng `2*P*R/(P+R)` và tính ROC-AUC bằng trung bình hạng (Average Rank / Mann-Whitney U) trong `O(N log N)` xử lý chuẩn cả điểm hòa!', timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Nhanh O(N log N) trên hàng triệu mẫu và chính xác 100% tới từng chữ số thập phân!', isOptimal: true },
    ],
    starterCode: `function classificationMetrics(yTrue, yScores, threshold = 0.5) {\n  // Trả về { precision, recall, f1, rocAuc }\n  \n}`,
    referenceSolution: `function classificationMetrics(yTrue, yScores, threshold = 0.5) {
  let tp = 0, fp = 0, fn = 0;
  let totalPos = 0, totalNeg = 0;

  const pairs = [];
  for (let i = 0; i < yTrue.length; i++) {
    const label = yTrue[i];
    const pred = yScores[i] >= threshold ? 1 : 0;
    if (label === 1) totalPos++; else totalNeg++;
    if (pred === 1 && label === 1) tp++;
    else if (pred === 1 && label === 0) fp++;
    else if (pred === 0 && label === 1) fn++;
    pairs.push({ score: yScores[i], label });
  }

  const precision = tp + fp === 0 ? 0 : tp / (tp + fp);
  const recall = tp + fn === 0 ? 0 : tp / (tp + fn);
  const f1 = precision + recall === 0 ? 0 : (2 * precision * recall) / (precision + recall);

  let rocAuc = 0;
  if (totalPos > 0 && totalNeg > 0) {
    pairs.sort((a, b) => a.score - b.score);
    let rankSumPos = 0;
    let i = 0;
    while (i < pairs.length) {
      let j = i;
      while (j < pairs.length && pairs[j].score === pairs[i].score) j++;
      const avgRank = (i + 1 + j) / 2;
      for (let k = i; k < j; k++) {
        if (pairs[k].label === 1) rankSumPos += avgRank;
      }
      i = j;
    }
    rocAuc = (rankSumPos - (totalPos * (totalPos + 1)) / 2) / (totalPos * totalNeg);
  }

  return { precision, recall, f1, rocAuc };
}`,
    xrayAnnotations: [
      {
        id: 'auc-1',
        startLine: 16,
        endLine: 18,
        title: 'Tại sao F1 Dùng Trung bình Điều hòa (Harmonic Mean)?',
        badge: 'Harmonic Mean F1',
        color: 'cyan',
        mustUnderstand: 'Trung bình điều hòa `2·P·R / (P + R)` **phạt cực nặng sự mất cân bằng**: F1 chỉ cao khi **CẢ Precision VÀ Recall đều cao**! Nếu 1 trong 2 tụt về `0.01`, F1 bị kéo sập xuống `~0.02` ngay lập tức.',
        dryRunTrace: '`P = 1.0, R = 0.5` -> `F1 = (2 * 1 * 0.5) / 1.5 = 0.6667`.',
        whatIsUsed: 'Zero-division guards cho `precision`, `recall`, `f1`.',
        methodApplied: 'Confusion Matrix Evaluation.',
        whyHere: 'Đặt ngưỡng `threshold` phù hợp trade-off kinh doanh (ví dụ chặn gian lận cần Recall cao, khóa tài khoản vĩnh viễn cần Precision cực cao).',
        pitfall: 'Đánh giá bằng Accuracy trên dữ liệu lệch lớp 99:1 là dấu hiệu lớn nhất của ứng viên thiếu kinh nghiệm thực tế!',
        localComplexity: 'O(N)',
      },
      {
        id: 'auc-2',
        startLine: 20,
        endLine: 35,
        title: 'Tính Exact ROC-AUC O(N log N) bằng Công thức Mann-Whitney U (Xử lý Điểm Hòa!)',
        badge: 'Mann-Whitney U AUC',
        color: 'amber',
        mustUnderstand: 'Thay vì so từng cặp `(pos, neg)` tốn O(N²), ta sắp tăng dần theo `score`: mọi mẫu cùng điểm được gán chung **hạng trung bình `avgRank = (i + 1 + j) / 2`**. Khi đó tổng số cặp `(pos > neg) + 0.5·(pos == neg)` đúng bằng `rankSumPos - P(P+1)/2`, chia cho tổng số cặp `P·N` cho ra **ROC-AUC chính xác 100%** trong O(N log N)!',
        dryRunTrace: '`[0.1(0), 0.35(1), 0.4(0), 0.8(1)]`: hạng của lớp 1 là `2` và `4` (`rankSum = 6`). `AUC = (6 - 2*3/2) / (2*2) = 3/4 = 0.75`!',
        whatIsUsed: 'Sort tăng dần + gom nhóm điểm bằng nhau `[i..j)` + Mann-Whitney U formula.',
        methodApplied: 'Tie-Aware Rank-Sum Concordance.',
        whyHere: 'Chính xác giống hệt `sklearn.metrics.roc_auc_score` tới 15 chữ số thập phân!',
        pitfall: 'Không gom nhóm các mẫu bằng điểm (`score === score`) sẽ làm kết quả phụ thuộc vào thứ tự sort ngẫu nhiên!',
        localComplexity: 'O(N log N)',
      },
    ],
    realWorldMappings: [
      { system: 'Stripe Radar / Meta Integrity / Prompt Guardrails', whereUsed: 'Model Selection & Threshold Calibration', detail: 'Dùng PR-AUC & ROC-AUC chọn mô hình trước khi cố định ngưỡng vận hành theo mục tiêu False Positive Rate.' },
    ],
    followUps: [
      { question: 'Khi dữ liệu cực kỳ mất cân bằng (0.01% dương), ROC-AUC hay PR-AUC phản ánh thực tế tốt hơn?', direction: '**PR-AUC (Precision-Recall AUC)**! Vì ROC-AUC chứa True Negatives khổng lồ trong `FPR = FP / (FP + TN)` nên dù tăng gấp 10 lần báo động giả `FP`, ROC-AUC vẫn có thể đẹp ở mức `0.98`, trong khi PR-AUC sụt giảm ngay lập tức!' },
    ],
    testCases: [
      { id: 'auc-t1', name: 'Precision, Recall, F1 & Exact ROC-AUC chuẩn', inputLabel: 'yTrue=[0,0,1,1], scores=[0.1,0.4,0.35,0.8]', expectedLabel: 'P=1, R=0.5, F1=0.6667, AUC=0.75', verifyScript: `const m=classificationMetrics([0,0,1,1],[0.1,0.4,0.35,0.8],0.5); const ok=m.precision===1 && m.recall===0.5 && Math.abs(m.f1-2/3)<1e-4 && Math.abs(m.rocAuc-0.75)<1e-6; return { pass: ok, actual: JSON.stringify(m), expected: 'P=1,R=0.5,F1=0.6667,AUC=0.75' };` },
      { id: 'auc-t2', name: 'Xử lý điểm hòa (Tied Scores) -> AUC = 0.5', inputLabel: 'yTrue=[0,1], scores=[0.5,0.5]', expectedLabel: 'rocAuc === 0.5', hidden: true, verifyScript: `const m=classificationMetrics([0,1],[0.5,0.5],0.5); return { pass: Math.abs(m.rocAuc-0.5)<1e-6, actual: String(m.rocAuc), expected: '0.5' };` },
    ],
  },
];
