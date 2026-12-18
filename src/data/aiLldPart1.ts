import type { CodingProblem } from '../types';

export const AI_LLD_PART1: CodingProblem[] = [
  {
    id: 'ai-recursive-text-chunker',
    number: 71,
    track: 'ai-lld',
    topic: 'RAG Architecture',
    title: 'Recursive Character Text Chunker with Overlap',
    subtitle: 'Chia tài liệu RAG theo phân cấp dấu tách (`\\n\\n → \\n → . → space`) bảo toàn ngữ cảnh với Overlap',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Anthropic', 'Cohere', 'LlamaIndex'],
    primaryPattern: 'Hierarchical Recursive Splitting + Overlap Sliding Merge',
    techniques: ['Separator Priority Fallback', 'Boundary-Aware Chunking', 'Context Overlap Carry-Over'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Cắt cố định mỗi 500 ký tự sẽ **chém ngang giữa câu hoặc giữa đoạn code** làm hỏng hoàn toàn embedding RAG! Hãy tự cài đặt `recursiveChunkText(text, { chunkSize, chunkOverlap, separators })`:\n- Thử tách theo thứ tự ưu tiên `["\\n\\n", "\\n", ". ", " ", ""]`.\n- Gom các mảnh nhỏ vào chung 1 chunk sao cho `<= chunkSize`; nếu 1 mảnh đơn lẻ vẫn `> chunkSize`, đệ quy xuống dấu tách mịn hơn kế tiếp!\n- Khi tạo chunk mới, giữ lại phần đuôi tối đa `chunkOverlap` ký tự của chunk trước để không mất mạch ngữ nghĩa ở đường cắt!',
    realContext:
      'Chất lượng Chunking quyết định tới **50%+ độ chính xác của hệ thống RAG** — đây chính là lõi bên dưới `RecursiveCharacterTextSplitter` của LangChain/LlamaIndex!',
    constraints: ['0 <= chunkOverlap < chunkSize', 'Không bao giờ trả về chunk rỗng hoặc vượt `chunkSize` (trừ khi separator cuối là "")'],
    examples: [
      { input: '2 đoạn ngăn bởi "\\n\\n", chunkSize=25, overlap=5', output: 'tách sạch theo ranh giới đoạn thay vì cắt ngang từ!', explanation: 'Ưu tiên giữ nguyên đoạn văn trước khi phải cắt tới câu hoặc từ.' },
    ],
    signals: [
      { trigger: 'Chia văn bản dài thành các mảnh nạp vào Embedding Model giới hạn token nhưng giữ trọn ý', meaning: 'Đệ quy giảm dần độ thô của dấu tách (Đoạn → Dòng → Câu → Từ → Ký tự) rồi gom tham lam có gối đầu Overlap.', leadsTo: 'Recursive Split Tree + Greedy Pack với tail overlap' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Fixed-size `text.slice(i, i + size)`', approach: 'Cắt cứng từng khúc cố định.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Cắt đôi giữa từ khóa quan trọng (`"micro" | "service"`) làm tụt mạnh Recall@K.' },
      { stage: 'Bước 2 — Recursive Hierarchical Splitter + Overlap (Optimal)', approach: 'Tách theo danh sách dấu phân cấp ưu tiên, chỉ đi sâu vào phần bị quá cỡ, rồi gom mảnh kèm overlap đuôi.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Giữ trọn cấu trúc đoạn/câu và nối mạch giữa 2 chunk liền kề!', isOptimal: true },
    ],
    starterCode: `function recursiveChunkText(text, { chunkSize = 100, chunkOverlap = 20, separators = ['\\n\\n', '\\n', '. ', ' ', ''] } = {}) {\n  // Trả về mảng các chunk chuỗi hợp lệ <= chunkSize\n  \n}`,
    referenceSolution: `function recursiveChunkText(text, {
  chunkSize = 100,
  chunkOverlap = 20,
  separators = ['\\n\\n', '\\n', '. ', ' ', ''],
} = {}) {
  const cleaned = text.trim();
  if (!cleaned) return [];
  if (cleaned.length <= chunkSize) return [cleaned];

  const splitAtomic = (segment, sepIdx) => {
    if (segment.length <= chunkSize || sepIdx >= separators.length) {
      return [segment];
    }
    const sep = separators[sepIdx];
    if (sep === '') {
      const hard = [];
      for (let i = 0; i < segment.length; i += chunkSize) {
        hard.push(segment.slice(i, i + chunkSize));
      }
      return hard;
    }

    const parts = segment.split(sep).filter((p) => p.length > 0);
    if (parts.length <= 1) {
      return splitAtomic(segment, sepIdx + 1);
    }

    const result = [];
    for (const part of parts) {
      if (part.length <= chunkSize) {
        result.push(part);
      } else {
        result.push(...splitAtomic(part, sepIdx + 1));
      }
    }
    return result;
  };

  const pieces = splitAtomic(cleaned, 0);
  const chunks = [];
  let current = '';

  for (const piece of pieces) {
    const candidate = current ? current + ' ' + piece : piece;
    if (candidate.length <= chunkSize) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      const overlap =
        chunkOverlap > 0 && current
          ? current.slice(Math.max(0, current.length - chunkOverlap)).trim()
          : '';
      const combined = overlap && (overlap + ' ' + piece).length <= chunkSize
        ? overlap + ' ' + piece
        : piece;
      current = combined;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}`,
    xrayAnnotations: [
      {
        id: 'rc-1',
        startLine: 10,
        endLine: 36,
        title: 'Đệ quy Phân cấp Dấu tách (`\\n\\n → \\n → . → space → ""`)',
        badge: 'Hierarchical Fallback',
        color: 'cyan',
        mustUnderstand: 'Nguyên tắc vàng của RAG Chunking: **cố giữ các đơn vị ngữ nghĩa lớn nhất có thể**! Chỉ khi một đoạn quá dài (`> chunkSize`) ta mới rơi xuống `sepIdx + 1` tách theo dòng, rồi theo câu, rồi theo từ; dấu `""` cuối cùng là chốt chặn bảo đảm kể cả 1 chuỗi base64/URL không có dấu cách vẫn bị cắt an toàn `<= chunkSize`!',
        dryRunTrace: 'Đoạn dài 80 ký tự (`chunkSize=50`) không có `\\n\\n` -> rơi sang `\\n` -> rơi sang `". "` -> tách sạch thành 2 câu!',
        whatIsUsed: 'Đệ quy `splitAtomic(segment, sepIdx)` với fallback `sep === ""`.',
        methodApplied: 'Recursive Top-Down Granularity Refinement.',
        whyHere: 'Áp dụng trực tiếp cho cả Markdown (thêm `"## "`, `"### "`) và Source Code (thêm `"function "`, `"class "`)!',
        pitfall: 'Không có chốt chặn `sep === ""` sẽ gây đệ quy vô hạn hoặc tạo ra chunk khổng lồ vượt giới hạn token của Embedding Model!',
        localComplexity: 'O(N)',
      },
      {
        id: 'rc-2',
        startLine: 40,
        endLine: 60,
        title: 'Gom Tham lam (Greedy Pack) & Mang theo Đuôi `chunkOverlap`',
        badge: 'Overlap Carry-Over',
        color: 'amber',
        mustUnderstand: 'Tại sao cần `chunkOverlap` (thường 10–15% `chunkSize`)? Vì câu trả lời có thể nằm đúng đường giao giữa cuối chunk #1 và đầu chunk #2! Ta cắt lấy phần đuôi dài `chunkOverlap` của `current` rồi gắn vào đầu chunk mới (có kiểm tra `<= chunkSize` để không bao giờ bị phình quá hạn mức)!',
        dryRunTrace: 'Chunk 1 kết thúc bằng `"Redis Lua"`, chunk 2 bắt đầu bằng `"Redis Lua đảm bảo nguyên tử..."` -> truy vấn `"Redis Lua nguyên tử"` khớp ngay chunk 2!',
        whatIsUsed: '`current.slice(Math.max(0, current.length - chunkOverlap))` + kiểm tra biên `<= chunkSize`.',
        methodApplied: 'Context-Preserving Sliding Packing.',
        whyHere: 'Ngăn mất đại từ tham chiếu ("nó", "hệ thống này") ngay đầu chunk mới.',
        pitfall: 'Đặt `chunkOverlap >= chunkSize` có thể khiến thuật toán đứng yên không tiến được (infinite loop)!',
        localComplexity: 'O(N)',
      },
    ],
    realWorldMappings: [
      { system: 'LangChain / LlamaIndex / OpenAI File Search', whereUsed: 'Document Ingestion Pipeline', detail: 'Chuẩn mặc định 512–800 token/chunk với 10–15% overlap, hoặc nâng cấp lên Contextual Retrieval (gắn thêm tóm tắt ngữ cảnh vào đầu mỗi chunk).' },
    ],
    followUps: [
      { question: 'Ngoài Character Chunking, kỹ thuật **Parent-Document (Small-to-Big) Retrieval** hoạt động thế nào?', direction: 'Index các **child chunk nhỏ** (150 token) để vector khớp siêu chính xác, nhưng khi tìm thấy lại trả về **parent chunk lớn** (800 token) cho LLM đọc đủ ngữ cảnh!' },
    ],
    testCases: [
      { id: 'rc-t1', name: 'Tách tôn trọng ranh giới đoạn & không vượt chunkSize', inputLabel: '3 đoạn, chunkSize=30, overlap=6', expectedLabel: 'mọi chunk <= 30 ký tự & giữ nguyên nội dung', verifyScript: `const txt='Redis cache fast.\\n\\nKafka handles async logs.\\n\\nPostgres ensures ACID.'; const chunks=recursiveChunkText(txt,{chunkSize:30,chunkOverlap:6}); const ok=chunks.length>=3 && chunks.every(c=>c.length>0 && c.length<=30); return { pass: ok, actual: JSON.stringify(chunks), expected: '3+ chunks each <= 30 chars' };` },
      { id: 'rc-t2', name: 'Chuỗi dài không có dấu cách vẫn bị cắt an toàn', inputLabel: '"a".repeat(25), chunkSize=10', expectedLabel: '3 chunks độ dài [10, 10, 5]', hidden: true, verifyScript: `const c=recursiveChunkText('a'.repeat(25),{chunkSize:10,chunkOverlap:0}); return { pass: JSON.stringify(c.map(x=>x.length))==='[10,10,5]', actual: JSON.stringify(c.map(x=>x.length)), expected: '[10,10,5]' };` },
    ],
  },
  {
    id: 'ai-vector-store-prefilter',
    number: 72,
    track: 'ai-lld',
    topic: 'RAG Architecture',
    title: 'In-Memory Vector Store (Pre-Filter + Top-K)',
    subtitle: 'Thiết kế kho lưu trữ Vector hỗ trợ L2 Pre-Normalization, Metadata Pre-Filtering & ACL Tenant Isolation',
    difficulty: 'Medium',
    companies: ['Pinecone', 'Qdrant', 'Weaviate', 'OpenAI'],
    primaryPattern: 'Unit-Normalized Vector Index + Metadata Pre-Filtering',
    techniques: ['Pre-Normalized Dot Product', 'Metadata Pre-Filter vs Post-Filter', 'Multi-Tenant ACL Isolation'],
    timeComplexity: 'upsert O(D), search O(N_filtered · D + N log N)',
    spaceComplexity: 'O(N · D)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Xây dựng `VectorStore` hỗ trợ:\n- `upsert(id, vector, metadata)`: Lưu hoặc ghi đè bản ghi (tự động chuẩn hóa L2 ngay lúc ghi để lúc tìm chỉ cần Dot Product!).\n- `search(queryVector, { topK = 5, filter = null, minScore = -1 })`: **Pre-filter** theo `filter` (object các cặp `{ key: value }` phải khớp 100%, ví dụ `{ tenantId: "acme", role: "public" }`) TRƯỚC khi tính điểm tương đồng và lấy Top-K!',
    realContext:
      'Trong RAG doanh nghiệp (Enterprise RAG), **Pre-Filtering theo quyền truy cập (ACL / `tenantId`)** là bắt buộc để không bao giờ rò rỉ dữ liệu mật của phòng ban khác và không bị lỗi "Post-Filter trả về 0 kết quả"!',
    constraints: ['Không dùng Post-Filter (lấy Top-K trước rồi mới lọc metadata -> dễ trả về rỗng!)', 'Hỗ trợ ghi đè `upsert` idempotent theo `id`'],
    examples: [
      { input: 'upsert 3 docs (tenant A & B) -> search(q, { topK: 2, filter: { tenant: "A" } })', output: 'chỉ trả về các doc thuộc tenant A sắp giảm dần theo cosine', explanation: 'Pre-filter loại bỏ tenant B ngay trước khi chấm điểm.' },
    ],
    signals: [
      { trigger: 'Tìm Top-K vector tương đồng NHƯNG phải thỏa điều kiện `tenantId / department / status`', meaning: 'Post-filtering (lấy Top-10 rồi lọc) có thể lọc mất 10/10 kết quả -> Bắt buộc **Pre-Filtering** (hoặc Filtered-HNSW trong Qdrant/Pinecone)!', leadsTo: 'L2-Normalize lúc `upsert` -> Pre-Filter metadata -> Dot Product -> Top-K' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Post-Filtering (BẪY KINH ĐIỂN!)', approach: 'Tìm Top-K toàn DB rồi mới lọc theo `tenantId`.', timeComplexity: 'O(N·D)', spaceComplexity: 'O(N·D)', bottleneckOrWin: 'Nếu tenant A chỉ chiếm 1% DB, Top-10 toàn cục có thể 100% thuộc tenant khác -> lọc xong còn `[]` rỗng!' },
      { stage: 'Bước 2 — Pre-Normalized Index + Metadata Pre-Filtering (Optimal)', approach: 'Chuẩn hóa L2 lúc `upsert`; lúc `search` lọc metadata trước rồi tính Dot Product và xếp hạng.', timeComplexity: 'O(N_filtered · D)', spaceComplexity: 'O(N·D)', bottleneckOrWin: 'Đảm bảo đủ Top-K hợp lệ, bảo mật tuyệt đối và bỏ qua phép tính vector trên các bản ghi bị loại!', isOptimal: true },
    ],
    starterCode: `class VectorStore {\n  constructor() {}\n  upsert(id, vector, metadata = {}) {}\n  search(queryVector, { topK = 5, filter = null, minScore = -1 } = {}) {}\n}`,
    referenceSolution: `class VectorStore {
  constructor() {
    this.records = new Map();
  }

  _normalize(vec) {
    let norm2 = 0;
    for (let i = 0; i < vec.length; i++) norm2 += vec[i] * vec[i];
    const norm = Math.sqrt(norm2);
    if (norm === 0) return new Array(vec.length).fill(0);
    return vec.map((v) => v / norm);
  }

  upsert(id, vector, metadata = {}) {
    this.records.set(id, {
      id,
      unitVec: this._normalize(vector),
      metadata: { ...metadata },
    });
  }

  search(queryVector, { topK = 5, filter = null, minScore = -1 } = {}) {
    const qUnit = this._normalize(queryVector);
    const filterEntries = filter ? Object.entries(filter) : null;
    const candidates = [];

    for (const rec of this.records.values()) {
      if (filterEntries) {
        let match = true;
        for (const [k, v] of filterEntries) {
          if (rec.metadata[k] !== v) {
            match = false;
            break;
          }
        }
        if (!match) continue;
      }

      let score = 0;
      for (let i = 0; i < qUnit.length; i++) {
        score += qUnit[i] * rec.unitVec[i];
      }

      if (score >= minScore) {
        candidates.push({ id: rec.id, score, metadata: rec.metadata });
      }
    }

    candidates.sort((a, b) => b.score - a.score);
    return candidates.slice(0, topK);
  }
}`,
    xrayAnnotations: [
      {
        id: 'vs-1',
        startLine: 14,
        endLine: 20,
        title: 'Write-Time L2 Normalization & Idempotent Upsert',
        badge: 'Write-Time Norm',
        color: 'cyan',
        mustUnderstand: 'Chuẩn hóa L2 **1 lần duy nhất lúc `upsert`** biến mọi truy vấn Cosine Similarity về sau thành **Dot Product thuần** (nhanh gấp ~3× vì không tính bình phương và `Math.sqrt` trên hàng triệu vector mỗi câu hỏi!).',
        dryRunTrace: '`upsert("d1", [3, 4])` lưu sẵn `unitVec = [0.6, 0.8]`.',
        whatIsUsed: '`Map<id, { id, unitVec, metadata }>` cho cập nhật O(1) không trùng lặp.',
        methodApplied: 'Amortized Index Precomputation.',
        whyHere: 'Mẫu chuẩn của mọi Vector DB (FAISS, Qdrant, Milvus).',
        pitfall: 'Quên chuẩn hóa `queryVector` ở dòng 23 sẽ làm điểm vượt ra ngoài `[-1, 1]`!',
        localComplexity: 'O(D)',
      },
      {
        id: 'vs-2',
        startLine: 27,
        endLine: 47,
        title: 'Metadata Pre-Filtering & `minScore` Threshold Guard',
        badge: 'Pre-Filter ACL',
        color: 'emerald',
        mustUnderstand: 'Lọc `filterEntries` **TRƯỚC** phép nhân vector mang lại 2 lợi ích lớn: (1) Nếu user chỉ có quyền xem 5% tài liệu, ta tiết kiệm luôn 95% phép nhân vector; (2) Luôn tìm đủ `topK` tài liệu hợp lệ! Thêm `minScore` giúp cắt bỏ các đoạn văn hoàn toàn không liên quan trước khi nhét rác vào prompt LLM!',
        dryRunTrace: 'Filter `{ tenant: "A" }` loại sạch bản ghi tenant B ngay trước khi tính `dot(qUnit, rec.unitVec)`.',
        whatIsUsed: '`filterEntries` check -> `score += qUnit[i] * rec.unitVec[i]` -> `score >= minScore`.',
        methodApplied: 'Filtered ANN / Pre-Filtered Retrieval.',
        whyHere: 'Trong Qdrant/Weaviate thực tế, Pre-Filter được tích hợp thẳng vào đồ thị HNSW bằng Payload Inverted Index!',
        pitfall: 'Không lọc ACL trước khi gửi context cho LLM là lỗ hổng bảo mật dữ liệu (Cross-Tenant Leakage) nghiêm trọng nhất của RAG doanh nghiệp!',
        localComplexity: 'O(N_filtered · D)',
      },
    ],
    realWorldMappings: [
      { system: 'Qdrant / Pinecone / pgvector', whereUsed: 'Filtered Vector Search', detail: 'Kết hợp Inverted Index cho Metadata (tenant, acl_groups, date) với HNSW Vector Graph.' },
    ],
    followUps: [
      { question: 'Nếu bộ lọc quá chặt (chỉ còn 0.1% điểm thỏa mãn), đồ thị HNSW tiêu chuẩn gặp vấn đề gì?', direction: 'Đồ thị HNSW có thể bị "đứt kết nối" (không đi tới được các điểm hợp lệ) -> Qdrant giải quyết bằng **Filterable HNSW** (tự động thêm cạnh phụ nối các nút cùng tenant hoặc chuyển sang quét brute-force khi tập lọc nhỏ hơn ngưỡng)!' },
    ],
    testCases: [
      { id: 'vs-t1', name: 'Pre-filter theo tenant & xếp hạng cosine chính xác', inputLabel: '3 docs across 2 tenants, filter tenant=A', expectedLabel: '["d2", "d1"] (không rò rỉ d3 của tenant B)', verifyScript: `const db=new VectorStore(); db.upsert('d1',[0,1],{tenant:'A'}); db.upsert('d2',[1,0.1],{tenant:'A'}); db.upsert('d3',[1,0],{tenant:'B'}); const res=db.search([1,0],{topK:2,filter:{tenant:'A'}}); return { pass: res.length===2 && res[0].id==='d2' && res[1].id==='d1', actual: JSON.stringify(res.map(x=>x.id)), expected: '["d2","d1"]' };` },
      { id: 'vs-t2', name: 'minScore cắt bỏ kết quả không liên quan', inputLabel: 'minScore = 0.8', expectedLabel: 'chỉ giữ doc >= 0.8', hidden: true, verifyScript: `const db=new VectorStore(); db.upsert('near',[1,0.1]); db.upsert('far',[0,1]); const res=db.search([1,0],{minScore:0.8}); return { pass: res.length===1 && res[0].id==='near', actual: JSON.stringify(res.map(x=>x.id)), expected: '["near"]' };` },
    ],
  },
  {
    id: 'ai-semantic-cache',
    number: 73,
    track: 'ai-lld',
    topic: 'LLM Cost & Latency',
    title: 'Semantic Cache (Embedding Lookup + TTL)',
    subtitle: 'Giảm 50–70% chi phí gọi LLM bằng Cache theo Độ tương đồng Ngữ nghĩa & Hết hạn TTL',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Redis (LangCache)', 'GPTCache', 'Cloudflare AI'],
    primaryPattern: 'Thresholded Embedding Similarity Cache + Lazy TTL Expiration',
    techniques: ['Cosine Threshold Gate (e.g. `>= 0.92`)', 'Lazy TTL Expiry with `nowFn`', 'Capacity Eviction'],
    timeComplexity: 'O(N · D)',
    spaceComplexity: 'O(Capacity · D)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Cache thông thường (`Map<string, response>`) hoàn toàn **MISS** giữa `"Giá gói Pro bao nhiêu?"` và `"Gói Pro có giá là bao nhiêu ạ?"` dù nghĩa giống hệt nhau!\n\nHãy xây dựng `SemanticCache({ similarityThreshold = 0.92, ttlMs = 60000, maxSize = 100, nowFn })`:\n- `set(embedding, response)`: Lưu kết quả kèm hạn dùng `expireAt = now + ttlMs` (đuổi mục cũ nhất nếu đầy `maxSize`).\n- `get(queryEmbedding)`: Tìm mục **chưa hết hạn** có Cosine Similarity **lớn nhất và `>= similarityThreshold`**, trả về `{ response, score }` hoặc `null`!',
    realContext:
      'Semantic Cache (RedisVL / GPTCache / Cloudflare AI Gateway) giúp ứng dụng CSKH & FAQ cắt giảm **40–70% hóa đơn OpenAI/Anthropic** và hạ độ trễ từ 2,500ms xuống còn **15ms**!',
    constraints: ['Bỏ qua và dọn các mục đã hết hạn `now >= entry.expireAt`', 'Chỉ HIT khi similarity `>= similarityThreshold`'],
    examples: [
      { input: 'threshold=0.95: lưu [1, 0] -> hỏi [0.99, 0.1] (cos≈0.995) -> HIT; hỏi [0.7, 0.7] (cos≈0.707) -> MISS', output: 'HIT câu gần nghĩa, MISS câu khác nghĩa!', explanation: 'Ngưỡng cao (>= 0.92–0.96) ngăn trả nhầm câu trả lời sai (False Positive Cache Hit)!' },
    ],
    signals: [
      { trigger: 'Hàng nghìn người dùng hỏi cùng một ý bằng nhiều cách diễn đạt hơi khác nhau -> muốn cache phản hồi LLM', meaning: 'So khớp bằng khoảng cách vector Embedding thay vì khớp chuỗi 100%, kèm ngưỡng chặt & TTL.', leadsTo: 'Semantic Vector Cache + Lazy Expiration + High Cosine Threshold' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Exact String Hash Cache', approach: 'Hash nguyên văn câu hỏi.', timeComplexity: 'O(1)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Hit rate cực thấp (<5%) với ngôn ngữ tự nhiên.' },
      { stage: 'Bước 2 — Semantic Similarity Cache + TTL + Threshold (Optimal)', approach: 'Chuẩn hóa vector, dọn mục hết hạn, chọn ứng viên tương đồng nhất vượt ngưỡng chặt `similarityThreshold`.', timeComplexity: 'O(N · D) hoặc O(log N) với HNSW', spaceComplexity: 'O(maxSize · D)', bottleneckOrWin: 'Đẩy Cache Hit Rate lên 40–70% trong hệ thống FAQ/Support!', isOptimal: true },
    ],
    starterCode: `class SemanticCache {\n  constructor({ similarityThreshold = 0.92, ttlMs = 60000, maxSize = 100, nowFn = () => Date.now() } = {}) {}\n  set(embedding, response) {}\n  get(queryEmbedding) {}\n}`,
    referenceSolution: `class SemanticCache {
  constructor({ similarityThreshold = 0.92, ttlMs = 60000, maxSize = 100, nowFn = () => Date.now() } = {}) {
    this.threshold = similarityThreshold;
    this.ttlMs = ttlMs;
    this.maxSize = maxSize;
    this.nowFn = nowFn;
    this.entries = [];
  }

  _norm(v) {
    let s = 0;
    for (let i = 0; i < v.length; i++) s += v[i] * v[i];
    const len = Math.sqrt(s);
    return len === 0 ? v.map(() => 0) : v.map((x) => x / len);
  }

  set(embedding, response) {
    const now = this.nowFn();
    this.entries = this.entries.filter((e) => now < e.expireAt);
    if (this.entries.length >= this.maxSize) {
      this.entries.shift();
    }
    this.entries.push({
      unitVec: this._norm(embedding),
      response,
      expireAt: now + this.ttlMs,
    });
  }

  get(queryEmbedding) {
    const now = this.nowFn();
    const q = this._norm(queryEmbedding);
    let best = null;
    let bestScore = -Infinity;

    const alive = [];
    for (const entry of this.entries) {
      if (now >= entry.expireAt) continue;
      alive.push(entry);

      let score = 0;
      for (let i = 0; i < q.length; i++) score += q[i] * entry.unitVec[i];
      if (score >= this.threshold && score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }
    this.entries = alive;

    return best ? { response: best.response, score: bestScore } : null;
  }
}`,
    xrayAnnotations: [
      {
        id: 'sc-1',
        startLine: 30,
        endLine: 49,
        title: 'Lazy Expiry Compaction & Bẫy False Positive của Semantic Cache!',
        badge: 'Threshold + Lazy Expiry',
        color: 'amber',
        mustUnderstand: 'Trong thực tế phỏng vấn AI Engineer, hãy NÓI RÕ trade-off cực kỳ quan trọng của Semantic Cache: nếu đặt `threshold` quá thấp (ví dụ `0.80`), hai câu `"Cách HỦY gói Pro"` và `"Cách MUA gói Pro"` có Cosine lên tới `0.87` sẽ bị trả **nhầm câu trả lời tai hại**! Vì vậy luôn phải đặt ngưỡng cao (`0.93–0.97`) hoặc chạy thêm 1 lớp Cross-Encoder / Entity Match kiểm chứng!',
        dryRunTrace: 'Mục hết hạn (`now >= expireAt`) bị lọc sạch ngay trong vòng duyệt `get()` -> không tốn timer nền!',
        whatIsUsed: 'Lọc `alive` + Dot Product trên `unitVec` + ngưỡng `score >= this.threshold`.',
        methodApplied: 'Lazy Expiration + Nearest-Above-Threshold Lookup.',
        whyHere: 'Giảm mạnh độ trễ và token cost cho hệ thống LLM production.',
        pitfall: 'Dùng Semantic Cache cho các câu hỏi cá nhân hóa ("Số dư tài khoản của tôi?") mà quên tách khóa theo `userId` sẽ làm rò rỉ dữ liệu người này sang người khác!',
        localComplexity: 'O(N · D)',
      },
    ],
    realWorldMappings: [
      { system: 'Redis LangCache / Cloudflare AI Gateway', whereUsed: 'LLM Semantic Response Caching', detail: 'Tích hợp ngay ở tầng AI Proxy để tiết kiệm 50%+ chi phí inference cho câu hỏi lặp lại.' },
    ],
    followUps: [
      { question: 'Khi nào TUYỆT ĐỐI KHÔNG nên dùng Semantic Cache?', direction: 'Các câu hỏi phụ thuộc thời gian thực ("giá cổ phiếu hôm nay"), ngữ cảnh hội thoại nhiều lượt dài, hoặc dữ liệu riêng tư theo từng tài khoản (trừ khi scope cache chặt theo `userId`).' },
    ],
    testCases: [
      { id: 'sc-t1', name: 'HIT câu gần nghĩa, MISS câu khác nghĩa & tự hết hạn TTL', inputLabel: 'threshold=0.95, ttl=1000ms', expectedLabel: 'hit -> miss -> expired', verifyScript: `let now=0; const c=new SemanticCache({similarityThreshold:0.95, ttlMs:1000, nowFn:()=>now}); c.set([1,0], 'Pro is $20'); const h1=c.get([0.99,0.1]); const m1=c.get([0.5,0.86]); now=1000; const m2=c.get([1,0]); const ok = h1 && h1.response==='Pro is $20' && m1===null && m2===null; return { pass: ok, actual: JSON.stringify({h1:h1?.response,m1,m2}), expected: '{"h1":"Pro is $20","m1":null,"m2":null}' };` },
    ],
  },
  {
    id: 'ai-mmr-reranker',
    number: 74,
    track: 'ai-lld',
    topic: 'RAG Architecture',
    title: 'Maximal Marginal Relevance (MMR) Reranker',
    subtitle: 'Chọn Top-K tài liệu RAG vừa LIÊN QUAN vừa ĐA DẠNG (chống 5 chunk lặp đi lặp lại cùng 1 ý!)',
    difficulty: 'Hard',
    companies: ['OpenAI', 'LangChain', 'Google', 'Spotify'],
    primaryPattern: 'Greedy Iterative Diversity Selection (`λ·Rel - (1-λ)·MaxRedundancy`)',
    techniques: ['Relevance vs Diversity Trade-off `λ`', 'Greedy Max-Marginal Selection', 'Pairwise Redundancy Penalty'],
    timeComplexity: 'O(K · N · D)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Một lỗi cực hay gặp trong RAG: tìm Top-5 tài liệu giống câu hỏi nhất nhưng cả 5 chunk đều đến từ cùng 1 đoạn văn na ná nhau -> lãng phí toàn bộ cửa sổ ngữ cảnh LLM!\n\nHãy cài đặt `mmrSelect(queryVec, docs, { topK, lambda = 0.5 })` (`docs` gồm `{ id, vector }`) chọn lần lượt `topK` tài liệu tối đa hóa công thức **MMR**:\n`MMR(d) = λ · sim(d, query) - (1 - λ) · max_{s ∈ Selected} sim(d, s)`!',
    realContext:
      'MMR được tích hợp sẵn trong `vectorstore.as_retriever(search_type="mmr")` của LangChain/LlamaIndex và trong tầng Re-ranking đa dạng hóa của Spotify/YouTube/News Feed!',
    constraints: ['Bước đầu tiên (`Selected` rỗng): chọn tài liệu có `sim(d, query)` cao nhất', '`lambda = 1` tương đương Top-K thuần; `lambda = 0` tối đa hóa độ đa dạng'],
    examples: [
      { input: 'docA=[1,0], docB=[0.99,0.01] (trùng ý A!), docC=[0.7,0.7] (góc nhìn mới), topK=2, lambda=0.5', output: '["docA", "docC"]', explanation: 'docB quá giống docA vừa chọn nên bị phạt nặng bởi (1-λ)·sim(B,A), nhường suất #2 cho docC mang thông tin mới!' },
    ],
    signals: [
      { trigger: 'Top-K kết quả bị lặp nội dung na ná nhau -> cần cân bằng **Relevance** và **Diversity**', meaning: 'Chọn tham lam từng phần tử một: thưởng độ khớp với `query`, trừ độ trùng lặp lớn nhất với các phần tử ĐÃ CHỌN!', leadsTo: 'Greedy MMR Loop chọn `argmax(λ·sim(d,q) - (1-λ)·maxSimToSelected)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Top-K Cosine thuần', approach: 'Chỉ sort theo `sim(d, query)`.', timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Chọn cả 2 bản sao gần như y hệt nhau (`docA` và `docB`), bỏ lỡ thông tin bổ sung ở `docC`!' },
      { stage: 'Bước 2 — Iterative Greedy MMR (Optimal)', approach: 'Ở mỗi bước `1..K`, chấm điểm MMR cho các ứng viên còn lại và cập nhật `maxSimToSelected` tăng dần trong O(N·D)!', timeComplexity: 'O(K · N · D)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Nhanh gọn (vì chỉ chạy trên Top-30 ứng viên đầu!), làm giàu thông tin context cho LLM rõ rệt!', isOptimal: true },
    ],
    starterCode: `function mmrSelect(queryVec, docs, { topK = 3, lambda = 0.5 } = {}) {\n  // docs = [{ id, vector }]; trả về mảng id đã chọn theo thứ tự MMR\n  \n}`,
    referenceSolution: `function mmrSelect(queryVec, docs, { topK = 3, lambda = 0.5 } = {}) {
  const cos = (a, b) => {
    let dot = 0, na = 0, nb = 0;
    for (let i = 0; i < a.length; i++) {
      dot += a[i] * b[i];
      na += a[i] * a[i];
      nb += b[i] * b[i];
    }
    const denom = Math.sqrt(na) * Math.sqrt(nb);
    return denom === 0 ? 0 : dot / denom;
  };

  const n = docs.length;
  const k = Math.min(topK, n);
  const querySims = docs.map((d) => cos(queryVec, d.vector));
  const maxRedundancy = new Array(n).fill(-Infinity);
  const chosen = new Set();
  const selectedIds = [];

  for (let step = 0; step < k; step++) {
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < n; i++) {
      if (chosen.has(i)) continue;
      const score =
        step === 0
          ? querySims[i]
          : lambda * querySims[i] - (1 - lambda) * maxRedundancy[i];
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) break;
    chosen.add(bestIdx);
    selectedIds.push(docs[bestIdx].id);

    for (let i = 0; i < n; i++) {
      if (chosen.has(i)) continue;
      const simToNew = cos(docs[i].vector, docs[bestIdx].vector);
      if (simToNew > maxRedundancy[i]) {
        maxRedundancy[i] = simToNew;
      }
    }
  }

  return selectedIds;
}`,
    xrayAnnotations: [
      {
        id: 'mmr-1',
        startLine: 20,
        endLine: 35,
        title: 'Công thức MMR: Cân bằng `λ · Relevance` và `(1 - λ) · Redundancy`',
        badge: 'MMR Trade-off',
        color: 'cyan',
        mustUnderstand: 'Ở `step === 0`, tập đã chọn còn rỗng nên ta chọn phần tử liên quan nhất với `query` (`querySims[i]`). Từ `step >= 1`, mọi ứng viên bị trừ điểm nặng nếu nó quá giống với BẤT KỲ phần tử nào đã nằm trong tập chọn (`maxRedundancy[i]`)!',
        dryRunTrace: 'Đã chọn `docA=[1,0]`: `docB=[0.99,0.01]` có `rel=0.999, redun=0.999 -> MMR=0`; còn `docC=[0.7,0.7]` có `rel=0.707, redun=0.707`... với `λ=0.5`, nếu `docC=[0.6,0.8]` và `q=[0.8,0.6]`, `docC` thắng áp đảo `docB`!',
        whatIsUsed: 'Công thức `lambda * querySims[i] - (1 - lambda) * maxRedundancy[i]`.',
        methodApplied: 'Greedy Submodular Maximization.',
        whyHere: 'Đẩy tối đa lượng thông tin mới vào mỗi 1,000 token của LLM prompt.',
        pitfall: 'Tính lại `max` trên toàn bộ tập `chosen` ở mỗi bước làm độ phức tạp thành `O(K² · N · D)`!',
        localComplexity: 'O(N) mỗi bước chọn',
      },
      {
        id: 'mmr-2',
        startLine: 40,
        endLine: 46,
        title: 'Tối ưu Incremental `maxRedundancy[i]` Giảm từ `O(K²·N·D)` Xuống `O(K·N·D)`!',
        badge: 'Incremental Max Cache',
        color: 'emerald',
        mustUnderstand: 'Mỗi khi chọn thêm đúng 1 phần tử mới `bestIdx`, ta chỉ cần so sánh các ứng viên còn lại với **đúng `bestIdx` mới thêm** rồi cập nhật `maxRedundancy[i] = max(maxRedundancy[i], sim(i, bestIdx))`! Đây là kỹ thuật memoization giúp tiết kiệm hệ số `K` lần phép nhân vector!',
        dryRunTrace: 'Chọn `bestIdx = 0` -> cập nhật 1 lượt `maxRedundancy` cho tất cả `i` chưa chọn -> bước tiếp theo tra cứu trong O(1)!',
        whatIsUsed: 'Mảng `maxRedundancy` cập nhật tăng dần sau mỗi lần chọn.',
        methodApplied: 'Incremental Running-Max Maintenance.',
        whyHere: 'Thể hiện rõ kỹ năng tối ưu thuật toán của kỹ sư hệ thống thực thụ.',
        pitfall: 'Quên khởi tạo `maxRedundancy` bằng `-Infinity` (khởi tạo `0` sẽ sai khi 2 vector ngược hướng có cosine âm)!',
        localComplexity: 'O(K · N · D) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'LangChain MMR / Spotify / Google News', whereUsed: 'Diversity-Aware Reranking', detail: 'Chống hiện tượng toàn bộ trang gợi ý hay toàn bộ context RAG chỉ nói đi nói lại 1 khía cạnh.' },
    ],
    followUps: [
      { question: 'Ngoài MMR, làm sao chọn tài liệu RAG có đa dạng nguồn tài liệu (Source Diversity)?', direction: 'Áp dụng thêm giới hạn cứng `maxChunksPerDocument = 2` (hoặc Determinantal Point Processes — DPP) để không để 1 file PDF dài chiếm trọn cả 5 slot!' },
    ],
    testCases: [
      { id: 'mmr-t1', name: 'Ưu tiên thông tin đa dạng thay vì bản sao trùng ý', inputLabel: 'docA=[0.95,0.31], docB=[0.96,0.28] (trùng ý A), docC=[0.5,0.86] (góc mới), q=[0.9,0.4]', expectedLabel: '["docA", "docC"]', verifyScript: `const docs=[{id:'docA',vector:[0.95,0.31]},{id:'docB',vector:[0.96,0.28]},{id:'docC',vector:[0.5,0.86]}]; const res=mmrSelect([0.9,0.4],docs,{topK:2,lambda:0.4}); return { pass: JSON.stringify(res)==='["docA","docC"]', actual: JSON.stringify(res), expected: '["docA","docC"]' };` },
    ],
  },
  {
    id: 'ai-token-budget-context',
    number: 75,
    track: 'ai-lld',
    topic: 'LLM Context Engineering',
    title: 'Token-Budget Context Window Manager',
    subtitle: 'Quản lý lịch sử chat theo trần Token: Ghim System Prompt + Giữ tin mới nhất + Chừa Output Reserve',
    difficulty: 'Easy',
    companies: ['OpenAI', 'Anthropic', 'Cursor', 'Vercel AI'],
    primaryPattern: 'Priority Pinning + Reverse-Order Greedy Budget Packing',
    techniques: ['System Prompt Pinning', 'Output Reserve Margin', 'Recency-First Backward Fill'],
    timeComplexity: 'O(M)',
    spaceComplexity: 'O(M)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Gửi lịch sử chat vượt quá giới hạn `maxContextTokens` sẽ khiến API LLM ném lỗi `400 context_length_exceeded`! Hãy viết `fitMessagesToBudget(messages, { maxTokens, reserveOutputTokens, countTokens })`:\n- Luôn giữ (pin) mọi tin nhắn `role === "system"` ở đầu.\n- Chừa sẵn `reserveOutputTokens` cho câu trả lời của LLM -> ngân sách thực còn `maxTokens - reserveOutputTokens`.\n- Duyệt các tin nhắn còn lại từ **MỚI NHẤT ngược về cũ** và chọn càng nhiều càng tốt trong ngân sách, sau đó trả lại đúng **thứ tự thời gian gốc**!',
    realContext:
      'Mọi Chatbot, IDE Coding Agent (Cursor/Antigravity) và Customer Support AI đều cần Context Manager để không bao giờ rớt System Prompt và không bao giờ vượt giới hạn context!',
    constraints: ['Luôn bảo toàn thứ tự thời gian gốc trong mảng trả về', 'System prompts luôn đứng đầu'],
    examples: [
      { input: 'sys(20), u1(30), a1(30), u2(30), budget=100, reserve=20', output: '[sys(20), a1(30), u2(30)] (tổng 80 <= 80)', explanation: 'Bỏ tin cũ nhất u1(30) để giữ trọn system prompt + các lượt mới nhất!' },
    ],
    signals: [
      { trigger: 'Đóng gói lịch sử hội thoại theo trần ngân sách token, ưu tiên System Prompt và tin mới nhất', meaning: 'Tách System Prompt (ưu tiên tuyệt đối) -> duyệt ngược từ tin mới nhất về cũ để cộng dồn ngân sách -> đảo ngược lại đúng thứ tự thời gian!', leadsTo: 'Pin System + Backward Recency Scan + Reverse Restore' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Cắt theo số lượng tin nhắn `messages.slice(-10)`', approach: 'Lấy cứng 10 tin cuối.', timeComplexity: 'O(1)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Chết ngay nếu 1 tin nhắn chứa file log dài 20,000 token — hoặc làm mất luôn `system` prompt ở index 0!' },
      { stage: 'Bước 2 — Pin System + Reserve Output + Backward Token Fill (Optimal)', approach: 'Trừ `reserveOutputTokens` + tổng token của `system` trước -> duyệt ngược từ cuối -> đảo lại.', timeComplexity: 'O(M)', spaceComplexity: 'O(M)', bottleneckOrWin: 'An toàn tuyệt đối về trần token và giữ 100% mạch hội thoại gần nhất!', isOptimal: true },
    ],
    starterCode: `function fitMessagesToBudget(messages, { maxTokens, reserveOutputTokens = 0, countTokens = (m) => m.content.length } = {}) {\n  // Ghim system prompts, chừa reserveOutputTokens, giữ các tin mới nhất vừa ngân sách\n  \n}`,
    referenceSolution: `function fitMessagesToBudget(messages, {
  maxTokens,
  reserveOutputTokens = 0,
  countTokens = (m) => m.content.length,
} = {}) {
  let remaining = maxTokens - reserveOutputTokens;
  const systemMsgs = [];
  const chatMsgs = [];

  for (const msg of messages) {
    if (msg.role === 'system') {
      systemMsgs.push(msg);
      remaining -= countTokens(msg);
    } else {
      chatMsgs.push(msg);
    }
  }

  if (remaining <= 0) return systemMsgs;

  const keptReversed = [];
  for (let i = chatMsgs.length - 1; i >= 0; i--) {
    const cost = countTokens(chatMsgs[i]);
    if (cost <= remaining) {
      keptReversed.push(chatMsgs[i]);
      remaining -= cost;
    } else {
      break;
    }
  }

  keptReversed.reverse();
  return [...systemMsgs, ...keptReversed];
}`,
    xrayAnnotations: [
      {
        id: 'tbc-1',
        startLine: 6,
        endLine: 19,
        title: 'Chừa Output Reserve & Ghim Cứng System Prompts',
        badge: 'System Pin + Reserve',
        color: 'cyan',
        mustUnderstand: 'Lỗi thực tế hay gặp nhất: tính `inputTokens <= maxContextWindow` mà quên rằng **Input + Output cùng chia sẻ chung cửa sổ ngữ cảnh** (hoặc quên chừa ngân sách cho câu trả lời dài)! Luôn trừ `reserveOutputTokens` ngay từ đầu và tách `system` ra riêng để không bao giờ bị cắt mất chỉ thị an toàn!',
        dryRunTrace: '`maxTokens=100, reserve=20` -> `remaining=80`. System tốn 20 -> còn `60` cho hội thoại.',
        whatIsUsed: 'Tách `systemMsgs` và `chatMsgs`, trừ dần biến `remaining`.',
        methodApplied: 'Priority Budget Partitioning.',
        whyHere: 'Bảo toàn 100% hướng dẫn hệ thống & định dạng JSON/Tool của ứng dụng.',
        pitfall: 'Không chừa `reserveOutputTokens` làm câu trả lời LLM bị cắt cụt giữa chừng (finish_reason = `length`)!',
        localComplexity: 'O(M)',
      },
      {
        id: 'tbc-2',
        startLine: 21,
        endLine: 33,
        title: 'Duyệt Ngược + `break` Ngay Khi Vượt Ngân sách (Tránh Tạo Lỗ Hổng Hội thoại!)',
        badge: 'Contiguous Recency',
        color: 'amber',
        mustUnderstand: 'Chú ý dòng **`else { break; }`** thay vì `continue`! Nếu tin #5 quá to không nhét vừa mà bạn `continue` nhảy cóc lấy tin #2 nhỏ hơn ở xa xưa, bạn sẽ tạo ra **lỗ hổng thời gian đứt gãy** (ví dụ mất câu hỏi nhưng lại giữ câu trả lời cũ!) khiến LLM bị ảo giác! Dùng `break` giữ cho phần lịch sử luôn liên tục tuyệt đối!',
        dryRunTrace: 'Giữ ngược `[u2, a1]` -> `.reverse()` trả về `[sys, a1, u2]` chuẩn thứ tự thời gian.',
        whatIsUsed: 'Vòng ngược `chatMsgs.length - 1` về `0` + `break` + `.reverse()`.',
        methodApplied: 'Contiguous Tail Retention.',
        whyHere: 'Trong hệ thống agent lớn (như `/compact`), các tin bị cắt sẽ được tóm tắt nén thành 1 tin `Summary` đặt ngay sau System Prompt!',
        pitfall: 'Dùng `continue` thay vì `break` hoặc quên đảm bảo cặp `tool_call` / `tool_result` đi liền nhau (nếu tách đôi cặp tool call sẽ bị API OpenAI/Anthropic báo lỗi 400)!',
        localComplexity: 'O(M)',
      },
    ],
    realWorldMappings: [
      { system: 'Cursor / Claude Code / ChatGPT Memory', whereUsed: 'Rolling Context Compaction', detail: 'Kết hợp giữ nguyên System Prompt + Summary các lượt cũ + giữ nguyên vẹn các lượt gần nhất.' },
    ],
    followUps: [
      { question: 'Nếu trong lịch sử có cặp tin nhắn `assistant(tool_call)` và `tool(tool_result)`, việc cắt giữa 2 tin này gây lỗi gì?', direction: 'API OpenAI/Anthropic ném lỗi `400` nếu có `tool_result` mồ côi không có `tool_call` đi trước -> phải gom cặp `tool_call + tool_results` thành **1 nhóm nguyên tử (atomic turn)** khi cắt ngân sách!' },
    ],
    testCases: [
      { id: 'tbc-t1', name: 'Ghim system, chừa reserve và giữ đoạn cuối liên tục', inputLabel: 'sys(20), u1(30), a1(30), u2(30); max=100, reserve=20', expectedLabel: '[sys, a1, u2]', verifyScript: `const msgs=[{role:'system',content:'s'.repeat(20)},{role:'user',content:'1'.repeat(30)},{role:'assistant',content:'2'.repeat(30)},{role:'user',content:'3'.repeat(30)}]; const kept=fitMessagesToBudget(msgs,{maxTokens:100,reserveOutputTokens:20}); return { pass: kept.length===3 && kept[0].role==='system' && kept[1].content[0]==='2' && kept[2].content[0]==='3', actual: JSON.stringify(kept.map(m=>m.content[0])), expected: '["s","2","3"]' };` },
    ],
  },
  {
    id: 'ai-shingling-jaccard-dedup',
    number: 76,
    track: 'ai-lld',
    topic: 'Data Pipeline & Pre-Training',
    title: 'Near-Duplicate Corpus Deduplicator (Shingling + Jaccard)',
    subtitle: 'Lọc văn bản trùng lặp gần giống cho tập dữ liệu Pre-Training / RAG bằng K-Shingling & Jaccard',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Meta AI', 'Databricks', 'HuggingFace'],
    primaryPattern: 'K-Word Shingling + Jaccard Set Similarity (`|A ∩ B| / |A ∪ B|`)',
    techniques: ['Word K-Gram Shingles', 'Jaccard Coefficient', 'Greedy Near-Dup Filtering'],
    timeComplexity: 'O(N² · S) (scales to O(N) via MinHash LSH)',
    spaceComplexity: 'O(N · S)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Một trong những phát hiện lớn nhất của LLM (FineWeb / Llama-3): **lọc bỏ văn bản trùng lặp gần giống (Near-Duplicates)** làm tăng mạnh chất lượng mô hình và giảm ghi nhớ nguyên văn (memorization)!\n\nViết hàm `deduplicateDocuments(docs, { shingleSize = 3, jaccardThreshold = 0.7 })`: chuyển mỗi tài liệu thành tập các **k-word shingles** (chữ thường), giữ lại tài liệu đầu tiên và loại bỏ các tài liệu sau có độ tương đồng Jaccard `|A ∩ B| / |A ∪ B| >= jaccardThreshold` với bất kỳ tài liệu nào đã được giữ!',
    realContext:
      'K-Shingling + Jaccard (và bản nén tốc độ cao **MinHash + LSH**) là bước bắt buộc trong mọi Data Pipeline xây dựng FineWeb, RedPajama và làm sạch kho tri thức RAG doanh nghiệp!',
    constraints: ['Chuẩn hóa chữ thường và bỏ dấu câu cơ bản trước khi tạo shingles', 'Nếu tài liệu ngắn hơn `shingleSize`, dùng toàn bộ tài liệu làm 1 shingle'],
    examples: [
      { input: '"the quick brown fox jumps" vs "the quick brown fox leaps"', output: 'Jaccard cao -> bị phát hiện gần trùng (tùy ngưỡng)!', explanation: 'Exact hash MD5 sẽ bỏ lọt 100% văn bản chỉ đổi 1 từ cuối, còn K-Shingling bắt được ngay!' },
    ],
    signals: [
      { trigger: 'Phát hiện 2 tài liệu gần giống nhau (chỉ khác ngày tháng, header, hoặc vài từ) mà MD5/SHA256 bỏ lọt', meaning: 'Biến văn bản thành **tập hợp các cụm K từ liên tiếp (Shingles)** rồi đo tỷ lệ giao/hợp Jaccard!', leadsTo: 'K-Shingle Set -> Jaccard `|A ∩ B| / (|A| + |B| - |A ∩ B|)` -> LSH MinHash ở quy mô tỷ tài liệu' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Exact Hash (SHA-256)', approach: 'Chỉ loại các file giống nhau 100% từng byte.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Bỏ lọt 90% bản sao web chỉ khác dấu cách, timestamp hay câu copyright ở chân trang!' },
      { stage: 'Bước 2 — K-Shingling + Jaccard Similarity (Optimal Foundation)', approach: 'Tạo tập k-gram từ liên tiếp, tính giao nhanh bằng duyệt trên Set nhỏ hơn và dùng `|A ∪ B| = |A| + |B| - |A ∩ B|`!', timeComplexity: 'O(N² · S)', spaceComplexity: 'O(N · S)', bottleneckOrWin: 'Bắt chuẩn near-duplicates và là nền tảng trực tiếp của MinHash LSH!', isOptimal: true },
    ],
    starterCode: `function deduplicateDocuments(docs, { shingleSize = 3, jaccardThreshold = 0.6 } = {}) {\n  // Trả về mảng các tài liệu đã lọc trùng gần giống\n  \n}`,
    referenceSolution: `function deduplicateDocuments(docs, { shingleSize = 3, jaccardThreshold = 0.6 } = {}) {
  const toShingles = (text) => {
    const words = text
      .toLowerCase()
      .replace(/[^a-z0-9\\s]/g, ' ')
      .split(/\\s+/)
      .filter(Boolean);

    const set = new Set();
    if (words.length <= shingleSize) {
      if (words.length > 0) set.add(words.join(' '));
      return set;
    }
    for (let i = 0; i <= words.length - shingleSize; i++) {
      set.add(words.slice(i, i + shingleSize).join(' '));
    }
    return set;
  };

  const jaccard = (setA, setB) => {
    if (setA.size === 0 && setB.size === 0) return 1;
    const [small, big] = setA.size <= setB.size ? [setA, setB] : [setB, setA];
    let inter = 0;
    for (const s of small) {
      if (big.has(s)) inter++;
    }
    const union = setA.size + setB.size - inter;
    return union === 0 ? 0 : inter / union;
  };

  const keptDocs = [];
  const keptSets = [];

  for (const doc of docs) {
    const s = toShingles(doc);
    const isNearDup = keptSets.some((prev) => jaccard(s, prev) >= jaccardThreshold);
    if (!isNearDup) {
      keptDocs.push(doc);
      keptSets.push(s);
    }
  }

  return keptDocs;
}`,
    xrayAnnotations: [
      {
        id: 'dedup-1',
        startLine: 2,
        endLine: 18,
        title: 'Tạo K-Word Shingles (Tại sao Dùng Cụm Từ Thay vì Tập Từ Đơn?)',
        badge: 'K-Gram Shingling',
        color: 'cyan',
        mustUnderstand: 'Tập từ đơn (Bag of Words) không phân biệt thứ tự câu (`"chó cắn người"` và `"người cắn chó"` có Jaccard = 1.0!). Dùng cụm `k = 3..5` từ liên tiếp (Shingles) bảo toàn cấu trúc câu nhưng vẫn chịu được việc sửa đổi vài từ lẻ ở đầu/cuối!',
        dryRunTrace: '`"a b c d e"` với `k=3` -> `Set { "a b c", "b c d", "c d e" }`.',
        whatIsUsed: 'Normalize lowercase + regex loại dấu câu + sliding window `k` từ.',
        methodApplied: 'Shingling Document Representation.',
        whyHere: 'Xử lý gọn cả tài liệu ngắn hơn `shingleSize` mà không trả Set rỗng.',
        pitfall: 'Không lọc từ rỗng `.filter(Boolean)` sẽ sinh ra shingle chứa khoảng trắng thừa.',
        localComplexity: 'O(Words)',
      },
      {
        id: 'dedup-2',
        startLine: 20,
        endLine: 29,
        title: 'Jaccard Không Cấp phát Set Hợp (`union = |A| + |B| - inter`) & Cầu nối MinHash LSH',
        badge: 'Zero-Alloc Jaccard',
        color: 'emerald',
        mustUnderstand: 'Hai tối ưu cực thông minh: (1) Luôn duyệt vòng `for` trên **Set nhỏ hơn `small`** để tra vào `big`; (2) Tính `union = setA.size + setB.size - inter` mà **KHÔNG tạo Set hợp mới** tốn RAM!\nVà khi scale lên 10 tỷ trang web (O(N²) bất khả thi): ta dùng **MinHash** nén mỗi Set thành chữ ký 128 số nguyên + **LSH (Locality-Sensitive Hashing)** nhóm thành từng band để tìm cặp trùng trong **O(N)**!',
        dryRunTrace: '2 Set cùng 4 shingle, trùng 3 -> `inter=3, union=5 -> Jaccard = 0.6`.',
        whatIsUsed: '`const [small, big] = ...` và `setA.size + setB.size - inter`.',
        methodApplied: 'Inclusion-Exclusion Principle + LSH Scaling Path.',
        whyHere: 'Câu trả lời chuẩn Staff AI Engineer khi phỏng vấn về Pre-training Data Deduplication!',
        pitfall: 'Tạo `new Set([...setA, ...setB])` mỗi cặp so sánh sẽ đốt RAM GC cực nặng.',
        localComplexity: 'O(min(|A|, |B|))',
      },
    ],
    realWorldMappings: [
      { system: 'HuggingFace FineWeb / Meta Llama-3 Data Pipeline', whereUsed: 'MinHash LSH Near-Dedup (5-grams, threshold 0.8)', detail: 'Loại bỏ hàng tỷ trang web trùng lặp trước khi pre-train LLM.' },
    ],
    followUps: [
      { question: 'MinHash ước lượng Jaccard Similarity bằng tính chất xác suất nào?', direction: 'Định lý vàng: với một hàm hoán vị ngẫu nhiên `h`, xác suất **`P(min(h(A)) === min(h(B))) === Jaccard(A, B)`**! Lặp với 128 hàm băm độc lập rồi băm từng band vào bảng LSH!' },
    ],
    testCases: [
      { id: 'dedup-t1', name: 'Loại văn bản gần trùng, giữ văn bản khác chủ đề', inputLabel: '3 docs (doc1 & doc2 gần giống)', expectedLabel: 'còn 2 docs [doc1, doc3]', verifyScript: `const docs=['The distributed Redis cache uses LRU eviction policy for speed','The distributed Redis cache uses LRU eviction policy for latency','Transformer attention scales dot product by square root of dk']; const out=deduplicateDocuments(docs,{shingleSize:3,jaccardThreshold:0.6}); return { pass: out.length===2 && out[0]===docs[0] && out[1]===docs[2], actual: String(out.length)+' docs', expected: '2 docs' };` },
    ],
  },
  {
    id: 'ai-citation-grounding-verifier',
    number: 77,
    track: 'ai-lld',
    topic: 'RAG Architecture',
    title: 'RAG Citation Grounding Verifier',
    subtitle: 'Kiểm chứng trích dẫn `[1][2]` trong câu trả lời LLM chống Ảo giác nguồn (Hallucinated Citations)',
    difficulty: 'Medium',
    companies: ['Perplexity', 'OpenAI', 'Anthropic', 'Google'],
    primaryPattern: 'Post-Generation Citation Parsing + Token-Overlap Attribution Guard',
    techniques: ['Regex Citation Extraction `[n]`', 'Out-of-Bounds Citation Detection', 'Lexical Grounding Support Score'],
    timeComplexity: 'O(Sentences · Tokens)',
    spaceComplexity: 'O(Tokens)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Khi bạn yêu cầu LLM trả lời kèm nguồn `[1], [2]` (kiểu Perplexity), mô hình vẫn hay **bịa ra nguồn `[9]` không tồn tại** hoặc gắn `[1]` vào một câu hoàn toàn không có căn cứ trong chunk #1!\n\nViết hàm `verifyCitations(answer, chunks, minOverlap = 0.3)` (`chunks` là mảng 0-indexed tương ứng `[1], [2], ...`) trả về:\n- `valid`: boolean (không có citation ID nào vượt biên/không tồn tại VÀ mọi câu có trích dẫn đều đạt tỷ lệ từ khóa trùng với chunk trích dẫn `>= minOverlap`).\n- `invalidIds`: danh sách các ID trích dẫn bịa đặt (ví dụ `[9]`).\n- `unsupportedClaims`: danh sách các câu có trích dẫn nhưng không khớp nội dung nguồn!',
    realContext:
      'Post-Generation Grounding Verification là chốt chặn an toàn bắt buộc trong Legal AI, Medical AI và Perplexity-style Answer Engines để đảm bảo mọi phát ngôn đều có căn cứ thật!',
    constraints: ['Citation `[1]` ánh xạ tới `chunks[0]`, `[2]` tới `chunks[1]`...', 'Bỏ qua stopwords cơ bản (`the, is, a, of, to, in, and`) khi tính tỷ lệ trùng từ khóa'],
    examples: [
      { input: 'answer="Redis uses Lua scripts [1]. Mars has 5 moons [1][9].", chunks=["Redis uses Lua scripts for atomicity"]', output: 'valid=false, invalidIds=[9], unsupportedClaims chứa câu về Mars!', explanation: 'Bắt đồng thời cả nguồn bịa [9] lẫn trích dẫn sai ngữ cảnh [1].' },
    ],
    signals: [
      { trigger: 'Chống LLM bịa đặt trích dẫn hoặc gắn sai số nguồn `[n]` sau khi sinh văn bản', meaning: 'Tách từng câu -> trích xuất mảng `[id]` -> kiểm tra biên `1 <= id <= chunks.length` -> đo độ phủ từ khóa nội dung giữa câu phát biểu và các chunk được dẫn!', leadsTo: 'Sentence Splitter + Citation Regex + Content-Word Grounding Check' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Chỉ kiểm tra câu trả lời có chứa ký tự `[1]` hay không', approach: 'Regex check tồn tại dấu ngoặc.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Bỏ lọt 100% trường hợp LLM bịa `[99]` hoặc trích dẫn sai nguồn!' },
      { stage: 'Bước 2 — Bounds Check + Stopword-Filtered Grounding Overlap (Optimal)', approach: 'Kiểm tra từng câu: mọi ID phải thuộc `[1..chunks.length]` và tỷ lệ content words của câu xuất hiện trong tập chunk trích dẫn phải `>= minOverlap`.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Chạy trong < 1ms ngay trên đường phản hồi để cảnh báo hoặc kích hoạt regenerate!', isOptimal: true },
    ],
    starterCode: `function verifyCitations(answer, chunks, minOverlap = 0.3) {\n  // Trả về { valid, invalidIds, unsupportedClaims }\n  \n}`,
    referenceSolution: `function verifyCitations(answer, chunks, minOverlap = 0.3) {
  const STOPWORDS = new Set(['the', 'is', 'a', 'an', 'of', 'to', 'in', 'and', 'for', 'on', 'with', 'are', 'as']);

  const extractTerms = (str) =>
    str
      .toLowerCase()
      .replace(/\\[\\d+\\]/g, ' ')
      .replace(/[^a-z0-9\\s]/g, ' ')
      .split(/\\s+/)
      .filter((w) => w.length > 1 && !STOPWORDS.has(w));

  const chunkTermSets = chunks.map((c) => new Set(extractTerms(c)));
  const sentences = answer
    .split(/(?<=[.!?])\\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const invalidIdsSet = new Set();
  const unsupportedClaims = [];

  for (const sentence of sentences) {
    const matches = [...sentence.matchAll(/\\[(\\d+)\\]/g)];
    if (matches.length === 0) continue;

    const validChunkSets = [];
    for (const m of matches) {
      const id = Number(m[1]);
      if (id < 1 || id > chunks.length) {
        invalidIdsSet.add(id);
      } else {
        validChunkSets.push(chunkTermSets[id - 1]);
      }
    }

    const claimTerms = extractTerms(sentence);
    if (claimTerms.length === 0) continue;

    if (validChunkSets.length === 0) {
      unsupportedClaims.push(sentence);
      continue;
    }

    let matched = 0;
    for (const term of claimTerms) {
      if (validChunkSets.some((set) => set.has(term))) matched++;
    }
    const overlap = matched / claimTerms.length;
    if (overlap < minOverlap) {
      unsupportedClaims.push(sentence);
    }
  }

  const invalidIds = Array.from(invalidIdsSet).sort((a, b) => a - b);
  return {
    valid: invalidIds.length === 0 && unsupportedClaims.length === 0,
    invalidIds,
    unsupportedClaims,
  };
}`,
    xrayAnnotations: [
      {
        id: 'cgv-1',
        startLine: 2,
        endLine: 11,
        title: 'Lọc Stopwords & Gỡ Tag `[\\d+]` Trước khi Đo Grounding',
        badge: 'Content-Term Extraction',
        color: 'cyan',
        mustUnderstand: 'Nếu không loại stopwords (`"the", "is", "of", "in"`), một câu bịa đặt hoàn toàn `"The cat is in the box [1]"` vẫn có thể trùng tới 50% từ vựng với bất kỳ đoạn văn tiếng Anh nào! Lọc stopwords buộc phép đo chỉ tính trên **từ khóa mang nghĩa (content words)**!',
        dryRunTrace: '`"Redis uses Lua scripts [1]"` -> `["redis", "uses", "lua", "scripts"]`.',
        whatIsUsed: '`STOPWORDS` Set + regex bỏ `[\\d+]` và ký tự đặc biệt.',
        methodApplied: 'Lexical Signal Filtering.',
        whyHere: 'Nhanh < 1ms để chạy đồng bộ (ở tầng cao hơn có thể kết hợp mô hình **NLI Entailment** như DeBERTa-NLI để kiểm chứng ngữ nghĩa sâu!).',
        pitfall: 'Chấm điểm cả các câu không chứa trích dẫn sẽ báo sai các câu chào hỏi/kết luận.',
        localComplexity: 'O(Words)',
      },
      {
        id: 'cgv-2',
        startLine: 21,
        endLine: 51,
        title: 'Chốt chặn 2 Lớp: Citation Bounds Check + Claim Support Score',
        badge: 'Dual Verification Gate',
        color: 'amber',
        mustUnderstand: 'Phân tách rõ 2 loại ảo giác của LLM:\n1. **Hallucinated Reference (`id < 1 || id > chunks.length`)**: Tự bịa số nguồn không có trong ngữ cảnh.\n2. **False Attribution (`overlap < minOverlap`)**: Số nguồn có thật nhưng nội dung câu phát biểu không khớp với nguồn đó!',
        dryRunTrace: '`"Mars has five moons [1][9]."` -> `9 > 1` (vào `invalidIds`) và `overlap` với chunk Redis = `0` (vào `unsupportedClaims`)!',
        whatIsUsed: '`matchAll(/\\[(\\d+)\\]/g)` + kiểm tra union các `validChunkSets` của câu đó.',
        methodApplied: 'Multi-Source Attribution Verification.',
        whyHere: 'Cho phép một câu tổng hợp thông tin từ nhiều nguồn `[1][2]` cùng lúc!',
        pitfall: 'Nhầm 0-indexed vs 1-indexed (`chunks[id]` thay vì `chunks[id - 1]`) sẽ kiểm tra lệch sang chunk bên cạnh!',
        localComplexity: 'O(Sentences · Terms)',
      },
    ],
    realWorldMappings: [
      { system: 'Perplexity / Google AI Overviews / Anthropic Citations API', whereUsed: 'Post-Generation Grounding Check', detail: 'Tự động gỡ hoặc gắn cờ các phát ngôn không được chứng minh bởi tài liệu nguồn.' },
    ],
    followUps: [
      { question: 'Hạn chế của Lexical Overlap và cách nâng cấp lên mức độ ngữ nghĩa?', direction: 'Lexical Overlap có thể bỏ lọt trường hợp phủ định ("Redis KHÔNG dùng Lua" vẫn trùng 100% từ khóa!) -> Production kết hợp tầng nhanh Lexical + tầng **NLI Cross-Encoder (Entailment / Contradiction / Neutral)**!' },
    ],
    testCases: [
      { id: 'cgv-t1', name: 'Phát hiện nguồn bịa [9] và phát ngôn không có căn cứ', inputLabel: '2 câu: 1 đúng nguồn, 1 sai nguồn & bịa [9]', expectedLabel: 'valid=false, invalidIds=[9], 1 unsupported', verifyScript: `const res=verifyCitations('Redis uses Lua scripts [1]. Mars has five moons [1][9].', ['Redis uses Lua scripts for atomic execution'], 0.4); return { pass: !res.valid && JSON.stringify(res.invalidIds)==='[9]' && res.unsupportedClaims.length===1, actual: JSON.stringify(res), expected: 'valid=false, invalidIds=[9], 1 unsupported' };` },
      { id: 'cgv-t2', name: 'Câu trả lời có căn cứ chuẩn -> valid = true', inputLabel: '2 câu trích dẫn đúng [1] và [2]', expectedLabel: 'valid=true', hidden: true, verifyScript: `const res=verifyCitations('Redis uses Lua [1]. Kafka stores partitioned logs [2].', ['Redis executes atomic Lua scripts', 'Kafka stores durable partitioned commit logs'], 0.5); return { pass: res.valid && res.invalidIds.length===0 && res.unsupportedClaims.length===0, actual: JSON.stringify(res), expected: 'valid=true' };` },
    ],
  },
  {
    id: 'ai-paged-kv-cache',
    number: 78,
    track: 'ai-lld',
    topic: 'LLM Inference Internals',
    title: 'Paged KV-Cache Block Allocator (vLLM PagedAttention)',
    subtitle: 'Tự code bộ cấp phát bộ nhớ VRAM không phân mảnh theo cơ chế Virtual Memory của OS (vLLM)',
    difficulty: 'Hard',
    companies: ['vLLM', 'OpenAI', 'Anthropic', 'NVIDIA (TensorRT-LLM)'],
    primaryPattern: 'OS Virtual Memory Paging (`Logical Block -> Physical Block Table`)',
    techniques: ['Free Physical Block Pool', 'Per-Sequence Block Table', 'On-Demand Block Growth', 'Zero External Fragmentation'],
    timeComplexity: 'O(1) appendToken, O(blocks) free',
    spaceComplexity: 'O(totalBlocks)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Tại sao vLLM đạt throughput cao gấp **2–4×** so với HuggingFace truyền thống? Trước vLLM, GPU cấp phát sẵn mảng liên tục `max_seq_len` (ví dụ 4096 token) cho MỖI request -> lãng phí **60–80% VRAM** do Internal & External Fragmentation!\n\nHãy tự cài đặt `PagedKVCacheAllocator(totalBlocks, blockSize)` (mỗi block vật lý chứa được `blockSize` token):\n- `allocate(seqId, initialTokens)`: Cấp đúng `ceil(initialTokens / blockSize)` block vật lý từ `freeBlocks` (ném lỗi `"OOM"` nếu không đủ).\n- `appendToken(seqId)`: Tăng độ dài chuỗi thêm 1 token; chỉ xin thêm 1 block vật lý mới khi block cuối cùng vừa đầy!\n- `free(seqId)`: Trả toàn bộ block vật lý của `seqId` về `freeBlocks` (không rò rỉ VRAM!).\n- `getBlockTable(seqId)` và `getFreeBlockCount()`.',
    realContext:
      'Bài báo **PagedAttention (vLLM, SOSP 2023)** áp dụng chính kiến trúc **Virtual Memory Paging của Hệ điều hành** vào KV-Cache GPU -> giải quyết triệt để phân mảnh VRAM và mở khóa cả **Prefix Caching (Copy-on-Write chia sẻ block của System Prompt giữa mọi user!)**!',
    constraints: ['Không để rò rỉ block vật lý khi `allocate` thất bại do OOM (All-or-Nothing Atomic Allocation)!', 'Tất cả block của 1 sequence không cần nằm liền kề nhau trên VRAM vật lý'],
    examples: [
      { input: 'totalBlocks=4, blockSize=4 -> allocate("req1", 5) tốn 2 block (còn 2); append 3 token vẫn nằm gọn trong block #2; append token thứ 9 mới xin block #3!', output: '0% external fragmentation, lãng phí tối đa < 1 block/request!', explanation: 'Chỉ cấp phát vật lý đúng khi cần thêm trang mới.' },
    ],
    signals: [
      { trigger: 'Cấp phát bộ nhớ động cho nhiều chuỗi tăng trưởng không biết trước độ dài cuối mà KHÔNG bị phân mảnh', meaning: 'Bỏ cấp phát mảng liên tục -> chia bộ nhớ thành các **Trang (Blocks) cố định** và dùng **Bảng trang (Block Table)** ánh xạ logic -> vật lý!', leadsTo: 'Free-Block Stack + `Map<seqId, { tokenCount, blockTable[] }>`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Cấp phát liền kề theo `maxTokens` cố định', approach: 'Mỗi request chiếm trọn 4096 slot ngay từ đầu.', timeComplexity: 'O(1)', spaceComplexity: 'Lãng phí 70% VRAM!', bottleneckOrWin: 'Batch size bị bóp nghẹt -> GPU bị đói compute!' },
      { stage: 'Bước 2 — Paged Block Table Allocator (Optimal)', approach: 'Duy trì `freeBlocks` Stack và bảng ánh xạ `blockTable` cho từng sequence; cấp phát nguyên tử, mở rộng lười từng block khi tràn, giải phóng sạch về `freeBlocks` khi xong!', timeComplexity: 'O(1) per token', spaceComplexity: 'Lãng phí < 4% VRAM!', bottleneckOrWin: 'Cốt lõi kiến trúc của vLLM, SGLang & TensorRT-LLM!', isOptimal: true },
    ],
    starterCode: `class PagedKVCacheAllocator {\n  constructor(totalBlocks, blockSize) {}\n  allocate(seqId, initialTokens) {}\n  appendToken(seqId) {}\n  free(seqId) {}\n  getBlockTable(seqId) {}\n  getFreeBlockCount() {}\n}`,
    referenceSolution: `class PagedKVCacheAllocator {
  constructor(totalBlocks, blockSize) {
    this.totalBlocks = totalBlocks;
    this.blockSize = blockSize;
    this.freeBlocks = [];
    for (let i = totalBlocks - 1; i >= 0; i--) {
      this.freeBlocks.push(i);
    }
    this.sequences = new Map();
  }

  allocate(seqId, initialTokens) {
    if (this.sequences.has(seqId)) throw new Error('SEQ_ALREADY_EXISTS');
    const blocksNeeded = Math.ceil(initialTokens / this.blockSize);
    if (blocksNeeded > this.freeBlocks.length) {
      throw new Error('OOM');
    }

    const blockTable = [];
    for (let i = 0; i < blocksNeeded; i++) {
      blockTable.push(this.freeBlocks.pop());
    }
    this.sequences.set(seqId, { tokenCount: initialTokens, blockTable });
    return [...blockTable];
  }

  appendToken(seqId) {
    const seq = this.sequences.get(seqId);
    if (!seq) throw new Error('SEQ_NOT_FOUND');

    const capacity = seq.blockTable.length * this.blockSize;
    if (seq.tokenCount >= capacity) {
      if (this.freeBlocks.length === 0) throw new Error('OOM');
      seq.blockTable.push(this.freeBlocks.pop());
    }
    seq.tokenCount++;
    return seq.tokenCount;
  }

  free(seqId) {
    const seq = this.sequences.get(seqId);
    if (!seq) return;
    for (const blockId of seq.blockTable) {
      this.freeBlocks.push(blockId);
    }
    this.sequences.delete(seqId);
  }

  getBlockTable(seqId) {
    const seq = this.sequences.get(seqId);
    return seq ? [...seq.blockTable] : null;
  }

  getFreeBlockCount() {
    return this.freeBlocks.length;
  }
}`,
    xrayAnnotations: [
      {
        id: 'pkv-1',
        startLine: 5,
        endLine: 18,
        title: 'Free-Block Stack O(1) & Kiểm tra OOM Nguyên tử Trước khi Pop',
        badge: 'Atomic OOM Guard',
        color: 'cyan',
        mustUnderstand: 'Kiểm tra `if (blocksNeeded > this.freeBlocks.length) throw new Error("OOM")` **TRƯỚC** khi gọi `pop()` đảm bảo tính **All-or-Nothing**: nếu thiếu block, KHÔNG 1 block vật lý nào bị rò rỉ ra ngoài `freeBlocks`!',
        dryRunTrace: '`totalBlocks=4, blockSize=4`: `allocate("A", 5)` cần `ceil(5/4) = 2` blocks -> pop `0, 1` -> còn `2` blocks trống.',
        whatIsUsed: '`freeBlocks` LIFO stack (cấp/trả O(1)) + `Math.ceil(initialTokens / this.blockSize)`.',
        methodApplied: 'OS Page Frame Allocator.',
        whyHere: 'Không cần mảng liên tiếp -> xóa sạch 100% External Fragmentation!',
        pitfall: 'Pop từng block trong vòng lặp rồi giữa chừng mới phát hiện hết block sẽ làm rò rỉ vĩnh viễn các block đã pop!',
        localComplexity: 'O(blocksNeeded)',
      },
      {
        id: 'pkv-2',
        startLine: 27,
        endLine: 37,
        title: 'Cấp phát Theo Nhu cầu Khi Decode Từng Token (`seq.tokenCount >= capacity`)',
        badge: 'On-Demand Paging',
        color: 'amber',
        mustUnderstand: 'Mỗi lần LLM sinh thêm 1 token, ta chỉ cần kiểm tra xem block cuối cùng còn chỗ trống không (`tokenCount < blockTable.length * blockSize`). Chỉ khi vừa khít đầy (1 lần mỗi `blockSize = 16` token!), ta mới xin thêm đúng 1 block vật lý bất kỳ từ `freeBlocks`!',
        dryRunTrace: 'Seq đang có 5 token (`capacity = 8`): append token #6, #7, #8 KHÔNG xin thêm block; tới token #9 (`8 >= 8`) mới pop thêm block thứ 3!',
        whatIsUsed: 'Kiểm tra `seq.tokenCount >= seq.blockTable.length * this.blockSize`.',
        methodApplied: 'Lazy Page Growth.',
        whyHere: 'Lãng phí bộ nhớ tối đa chỉ là `blockSize - 1` token ở trang cuối cùng (vài % thay vì 70%!).',
        pitfall: 'Trong vLLM thật, khi xảy ra `OOM` lúc đang decode, Scheduler không crash mà thực hiện **Preemption** (tạm hoán đổi KV-Cache của request ưu tiên thấp ra CPU RAM hoặc recompute sau)!',
        localComplexity: 'O(1) mỗi token',
      },
    ],
    realWorldMappings: [
      { system: 'vLLM / SGLang (RadixAttention)', whereUsed: 'GPU KV-Cache Memory Manager', detail: 'SGLang còn gắn các physical block này vào một **Radix Tree** để tái sử dụng KV-Cache cho các System Prompt & Few-Shot Examples giống nhau giữa hàng nghìn user!' },
    ],
    followUps: [
      { question: 'Làm sao mở rộng `PagedKVCacheAllocator` để hỗ trợ **Prefix Caching** (nhiều request dùng chung System Prompt 2,000 token)?', direction: 'Thêm bộ đếm tham chiếu **`refCount[blockId]`** + Hash Map `prefixHash -> blockId`! Các request dùng chung System Prompt cùng trỏ vào 1 physical block (`refCount++`); chỉ khi `refCount` giảm về `0` mới trả về `freeBlocks`, và khi ghi đè thì dùng **Copy-on-Write**!' },
    ],
    testCases: [
      { id: 'pkv-t1', name: 'Cấp phát, mở rộng đúng ranh giới block và giải phóng sạch', inputLabel: '4 blocks x size 4 -> alloc(5), append 4 lần, free', expectedLabel: 'blocks: 2 -> 2 -> 3 -> free trả đủ 4', verifyScript: `const kv=new PagedKVCacheAllocator(4,4); kv.allocate('s1',5); const b1=kv.getBlockTable('s1').length; kv.appendToken('s1'); kv.appendToken('s1'); kv.appendToken('s1'); const b2=kv.getBlockTable('s1').length; kv.appendToken('s1'); const b3=kv.getBlockTable('s1').length; kv.free('s1'); const freeAfter=kv.getFreeBlockCount(); return { pass: b1===2 && b2===2 && b3===3 && freeAfter===4, actual: JSON.stringify({b1,b2,b3,freeAfter}), expected: '{"b1":2,"b2":2,"b3":3,"freeAfter":4}' };` },
      { id: 'pkv-t2', name: 'OOM nguyên tử không làm rò rỉ block', inputLabel: '2 blocks, yêu cầu 3 blocks', expectedLabel: 'throw OOM và vẫn còn nguyên 2 free blocks', hidden: true, verifyScript: `const kv=new PagedKVCacheAllocator(2,4); let oom=false; try{ kv.allocate('big',9); }catch(e){ oom=e.message==='OOM'; } return { pass: oom && kv.getFreeBlockCount()===2, actual: JSON.stringify({oom,free:kv.getFreeBlockCount()}), expected: '{"oom":true,"free":2}' };` },
    ],
  },
  {
    id: 'ai-continuous-batching',
    number: 79,
    track: 'ai-lld',
    topic: 'LLM Inference Internals',
    title: 'Continuous Batching Scheduler (Iteration-Level)',
    subtitle: 'Tự code bộ lập lịch Continuous Batching (Orca/vLLM) lấp đầy slot GPU ngay khi 1 request gặp `<EOS>`',
    difficulty: 'Medium',
    companies: ['vLLM', 'OpenAI', 'Together AI', 'NVIDIA'],
    primaryPattern: 'Iteration-Level Dynamic Batch Scheduling (Zero Padding Waste)',
    techniques: ['Slot Refill on EOS', 'Iteration-Level Stepping', 'FIFO Waiting Queue', 'Throughput vs Static Batching'],
    timeComplexity: 'O(Steps · maxBatchSize)',
    spaceComplexity: 'O(Requests)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Với **Static Batching** (batch = 2): nếu Request A chỉ cần sinh 2 token còn Request B cần sinh 100 token, GPU phải chờ A ngồi không suốt **98 bước** trước khi nạp Request C!\n\nHãy cài đặt `simulateContinuousBatching(requests, maxBatchSize)` (`requests` là mảng `{ id, tokensNeeded }`): ở **MỖI bước (iteration)**, ngay khi bất kỳ request nào sinh đủ `tokensNeeded` (gặp `<EOS>`), nó lập tức rời batch và **nhường slot ngay cho request kế tiếp trong hàng đợi** ở bước sau! Trả về `{ totalSteps, completionStepById }`!',
    realContext:
      'Continuous Batching (Orca, OSDI 2022) kết hợp PagedAttention là bộ đôi giúp tăng **10×–20× thông lượng phục vụ LLM** trên cùng phần cứng GPU!',
    constraints: ['Mọi request trong `running` đều sinh 1 token trong mỗi step', 'Nạp request mới từ `waiting` vào các slot trống trước mỗi step'],
    examples: [
      { input: 'batch=2: A(2 tokens), B(5 tokens), C(2 tokens)', output: 'totalSteps = 5 (A xong bước 2 -> C vào bước 3 xong bước 4 -> B xong bước 5)! Static Batching tốn tận 7 bước!', explanation: 'Loại bỏ hoàn toàn thời gian chết do độ dài câu trả lời chênh lệch!' },
    ],
    signals: [
      { trigger: 'Các request LLM có độ dài output khác xa nhau (10 token vs 2,000 token) -> muốn tối đa hóa GPU utilization', meaning: 'Đổi đơn vị lập lịch từ **cấp Request (Static)** sang **cấp Iteration / từng token (Continuous)**!', leadsTo: 'While loop theo từng step: Fill empty slots -> Decode 1 token cho tất cả -> Evict completed' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Static Batching (Chờ cả nhóm xong mới lấy nhóm mới)', approach: 'Gom lô `B` request, chờ `max(tokensNeeded)` rồi mới lấy lô kế.', timeComplexity: 'Lãng phí GPU tới 50–80%!', spaceComplexity: 'O(B)', bottleneckOrWin: 'Bị nghẽn nặng bởi **Straggler Request** (1 câu trả lời dài kéo tụt toàn bộ batch)!' },
      { stage: 'Bước 2 — Iteration-Level Continuous Batching (Optimal)', approach: 'Ở đầu mỗi step, lấp đầy mọi slot trống từ hàng đợi -> chạy 1 bước decode cho tất cả -> đẩy ngay request vừa hoàn thành ra ngoài.', timeComplexity: 'Tối đa hóa thông lượng GPU', spaceComplexity: 'O(N)', bottleneckOrWin: 'Xóa bỏ hoàn toàn padding waste & straggler idle time!', isOptimal: true },
    ],
    starterCode: `function simulateContinuousBatching(requests, maxBatchSize) {\n  // requests = [{ id, tokensNeeded }]; trả về { totalSteps, completionStepById }\n  \n}`,
    referenceSolution: `function simulateContinuousBatching(requests, maxBatchSize) {
  const queue = requests.map((r) => ({ id: r.id, remaining: r.tokensNeeded }));
  let head = 0;
  let running = [];
  let step = 0;
  const completionStepById = {};

  while (head < queue.length || running.length > 0) {
    while (running.length < maxBatchSize && head < queue.length) {
      running.push(queue[head++]);
    }

    step++;
    const stillRunning = [];
    for (const req of running) {
      req.remaining--;
      if (req.remaining <= 0) {
        completionStepById[req.id] = step;
      } else {
        stillRunning.push(req);
      }
    }
    running = stillRunning;
  }

  return { totalSteps: step, completionStepById };
}`,
    xrayAnnotations: [
      {
        id: 'cbatch-1',
        startLine: 8,
        endLine: 23,
        title: 'Vòng Lặp Cấp Iteration: `Fill Slots → Step 1 Token → Evict Finished`',
        badge: 'Iteration-Level Loop',
        color: 'cyan',
        mustUnderstand: 'Hãy thấy rõ sự khác biệt cực lớn: ngay cuối bước `step = 2`, Request A vừa xong (`remaining === 0`) bị rút khỏi `running`. Đầu bước `step = 3`, vòng `while (running.length < maxBatchSize)` lập tức nhét Request C vào chạy song song với Request B! Tổng thời gian chỉ còn **5 bước** thay vì `max(2,5) + 2 = 7` bước!',
        dryRunTrace: 'Step 1: [A(1), B(4)]; Step 2: [A(0->DONE!), B(3)]; Step 3: [B(2), C(1)]; Step 4: [B(1), C(0->DONE!)]; Step 5: [B(0->DONE!)]!',
        whatIsUsed: 'Queue con trỏ `head`, mảng `running` tối đa `maxBatchSize`, và lọc `stillRunning` mỗi bước.',
        methodApplied: 'Dynamic Slot Refilling Scheduler.',
        whyHere: 'Trong thực tế, để tránh 1 request mới có prompt 10K token (Prefill nặng) làm giật latency các request đang Decode, vLLM còn dùng **Chunked Prefill** (chặt prompt 10K thành từng khúc 512 token ghép chung vào batch decode)!',
        pitfall: 'Quên điều kiện `|| running.length > 0` ở vòng `while` ngoài sẽ dừng sớm khi request cuối vừa vào `running` nhưng chưa chạy xong!',
        localComplexity: 'O(Steps · B)',
      },
    ],
    realWorldMappings: [
      { system: 'vLLM / HuggingFace TGI / TensorRT-LLM', whereUsed: 'In-Flight / Continuous Batching + Chunked Prefill', detail: 'Tăng thông lượng 10x+ trên cùng 1 cụm GPU H100/A100.' },
    ],
    followUps: [
      { question: 'Tại sao kết hợp Prefill (prompt dài) và Decode (sinh 1 token) trong cùng 1 batch gây giật **ITL (Inter-Token Latency)**, và giải pháp là gì?', direction: 'Dùng **Chunked Prefill** (chia nhỏ prompt dài vào từng iteration) hoặc **Prefill-Decode Disaggregation** (tách cụm GPU Prefill Compute-bound riêng và cụm GPU Decode Memory-Bandwidth-bound riêng như DeepSeek/DistServe)!' },
    ],
    testCases: [
      { id: 'cbatch-t1', name: 'Lấp slot ngay khi A hoàn thành -> tổng 5 bước thay vì 7', inputLabel: 'A(2), B(5), C(2), batch=2', expectedLabel: 'totalSteps=5, A@2, C@4, B@5', verifyScript: `const r=simulateContinuousBatching([{id:'A',tokensNeeded:2},{id:'B',tokensNeeded:5},{id:'C',tokensNeeded:2}],2); const ok=r.totalSteps===5 && r.completionStepById.A===2 && r.completionStepById.C===4 && r.completionStepById.B===5; return { pass: ok, actual: JSON.stringify(r), expected: 'totalSteps=5, A@2, C@4, B@5' };` },
    ],
  },
  {
    id: 'ai-sse-stream-parser',
    number: 80,
    track: 'ai-lld',
    topic: 'LLM Streaming & Protocols',
    title: 'SSE Token Stream Parser (Split-Chunk Safe)',
    subtitle: 'Tự code bộ đọc luồng Server-Sent Events (`data: {...}\\n\\n`) chịu được gói TCP bị cắt đôi bất kỳ!',
    difficulty: 'Medium',
    companies: ['OpenAI', 'Anthropic', 'Vercel AI SDK', 'Cloudflare'],
    primaryPattern: 'Stateful Line/Frame Buffer + Incremental SSE Protocol Parser',
    techniques: ['Residual Incomplete-Frame Buffer', 'Event Frame Delimiter (`\\n\\n`)', '`[DONE]` Sentinel Termination', 'Graceful Error Tolerance'],
    timeComplexity: 'O(Total Bytes)',
    spaceComplexity: 'O(Max Single Event Size)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Rất nhiều lập trình viên vibe-code bị bug trắng màn hình khi streaming OpenAI/Anthropic vì viết `JSON.parse(chunk)` thẳng trên mỗi mảnh `ReadableStream`! Thực tế mạng TCP có thể **cắt ngang giữa 1 dòng JSON** (`chunk1 = "data: {\"del"`, `chunk2 = "ta\":\"Hi\"}\\n\\n"`) hoặc gộp 3 event vào 1 chunk!\n\nHãy xây dựng class `SSETokenParser`:\n- `feed(rawChunk)`: Nạp 1 mảnh chuỗi thô bất kỳ, trả về mảng các token string trích xuất được từ trường `delta` của các event hoàn chỉnh đã sẵn sàng (dừng sạch khi gặp `data: [DONE]`).\n- Phải giữ lại phần dư chưa kết thúc bằng `\\n\\n` trong `this.buffer` để nối tiếp với chunk sau!',
    realContext:
      'Mọi API LLM (OpenAI Responses, Anthropic Messages, Gemini Streaming, Vercel AI SDK) đều dùng chuẩn **SSE (Server-Sent Events)** — viết sai buffer là nguồn gốc số 1 của lỗi mất chữ/crash JSON lúc streaming!',
    constraints: ['Xử lý chuẩn cả 1 event bị xé qua 3 chunk lẫn 3 event dính liền trong 1 chunk', 'Không lỗi khi gặp dòng rỗng hoặc dòng comment SSE bắt đầu bằng `:`'],
    examples: [
      { input: 'chunk1="data: {\\"del", chunk2="ta\\":\\"Hello\\"}\\n\\ndata: [DONE]\\n\\n"', output: 'chunk1 -> [], chunk2 -> ["Hello"]', explanation: 'Buffer giữ phần dở dang của chunk 1 cho tới khi gặp dấu kết thúc khung \\n\\n ở chunk 2!' },
    ],
    signals: [
      { trigger: 'Đọc giao thức phân khung văn bản (SSE / NDJSON) trên luồng byte/chunk bị chia cắt tùy ý bởi TCP', meaning: 'TUYỆT ĐỐI không giả định `1 TCP chunk === 1 event` -> luôn dùng **Stateful Residual Buffer** tách theo delimiter `\\n\\n` và giữ lại phần tử cuối cùng chưa trọn vẹn!', leadsTo: '`this.buffer += chunk` -> tách bằng `\\n\\n` -> giữ lại `parts.pop()` làm buffer mới' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — `JSON.parse(chunk.replace("data: ", ""))` (VỠ NGAY TRÊN MẠNG THẬT!)', approach: 'Giả định mỗi chunk từ `fetch` chứa đúng 1 JSON trọn vẹn.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Vỡ `SyntaxError: Unexpected end of JSON input` ngay khi proxy/CDN cắt gói tin!' },
      { stage: 'Bước 2 — Stateful Frame Buffer (`split("\\n\\n")` + `parts.pop()`) (Optimal)', approach: 'Cộng dồn vào `this.buffer`, chuẩn hóa `\\r\\n`, tách theo `\\n\\n`, luôn giữ lại phần dư cuối vào `this.buffer` và chỉ parse các khung đã hoàn chỉnh!', timeComplexity: 'O(Total Bytes)', spaceComplexity: 'O(1 frame)', bottleneckOrWin: 'Chịu được mọi kiểu xé lẻ từng 1 ký tự một!', isOptimal: true },
    ],
    starterCode: `class SSETokenParser {\n  constructor() {\n    this.buffer = '';\n    this.done = false;\n  }\n  feed(chunk) {\n    // Trả về mảng các chuỗi delta trích xuất được từ các event hoàn chỉnh\n  }\n}`,
    referenceSolution: `class SSETokenParser {
  constructor() {
    this.buffer = '';
    this.done = false;
  }

  feed(chunk) {
    if (this.done || !chunk) return [];
    this.buffer += chunk.replace(/\\r\\n/g, '\\n');

    const frames = this.buffer.split('\\n\\n');
    this.buffer = frames.pop() ?? '';

    const tokens = [];
    for (const frame of frames) {
      const dataLines = frame
        .split('\\n')
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.slice(5).trim());

      if (dataLines.length === 0) continue;
      const payload = dataLines.join('\\n');

      if (payload === '[DONE]') {
        this.done = true;
        break;
      }

      const parsed = JSON.parse(payload);
      if (typeof parsed.delta === 'string') {
        tokens.push(parsed.delta);
      }
    }

    return tokens;
  }
}`,
    xrayAnnotations: [
      {
        id: 'sse-1',
        startLine: 9,
        endLine: 12,
        title: 'Chiêu Kinh điển của Mọi Stream Parser: `frames = buffer.split("\\n\\n"); buffer = frames.pop();`',
        badge: 'Residual Frame Buffer',
        color: 'cyan',
        mustUnderstand: 'Hãy hiểu 2 dòng cực kỳ thanh lịch này:\n- Nếu `buffer` kết thúc ĐÚNG bằng `\\n\\n`, phần tử cuối sau `.split("\\n\\n")` là `""` -> `frames.pop()` đặt lại `this.buffer = ""` sạch sẽ!\n- Nếu `buffer` đang bị cắt dở giữa chừng (chưa có `\\n\\n`), phần tử cuối chính là đoạn dở dang đó -> `frames.pop()` giữ nguyên nó lại trong `this.buffer` chờ chunk kế tiếp ghép vào!',
        dryRunTrace: '`"data: {\\"del"` -> `split` ra `["data: {\\"del"]` -> `pop()` giữ nguyên vào `buffer`, `frames = []` (an toàn không parse lỗi!).',
        whatIsUsed: '`replace(/\\r\\n/g, "\\n")` + `.split("\\n\\n")` + `frames.pop()`.',
        methodApplied: 'TCP Stream Framing / Defragmentation.',
        whyHere: 'Hoạt động chính xác 100% kể cả khi mạng đẩy vào từng 1 ký tự một!',
        pitfall: 'Quên chuẩn hóa `\\r\\n` thành `\\n` sẽ hỏng trên các server Windows/proxy gửi CRLF (`\\r\\n\\r\\n`)!',
        localComplexity: 'O(length of chunk)',
      },
      {
        id: 'sse-2',
        startLine: 15,
        endLine: 32,
        title: 'Bỏ qua SSE Keep-Alive Comment (`: ping`), Hỗ trợ Multi-Line `data:` & Chốt `[DONE]`',
        badge: 'SSE Spec Compliance',
        color: 'emerald',
        mustUnderstand: 'Theo chuẩn SSE (WHATWG): (1) Server hay gửi dòng `: keep-alive\\n\\n` để giữ kết nối qua Load Balancer -> lọc `startsWith("data:")` tự động bỏ qua dòng comment an toàn; (2) Một event có thể có nhiều dòng `data:` nối lại bằng `\\n`; (3) Gặp `[DONE]` thì đánh dấu `this.done = true` và `break` ngay!',
        dryRunTrace: 'Chunk chứa 2 event liền nhau + `[DONE]` -> trích đủ cả 2 `delta` rồi dừng sạch trước mọi dữ liệu thừa phía sau.',
        whatIsUsed: '`startsWith("data:")`, `slice(5).trim()`, và kiểm tra `payload === "[DONE]"`.',
        methodApplied: 'Protocol State Machine Parsing.',
        whyHere: 'Đây là code nền tảng chạy trong mọi SDK Streaming AI hiện đại.',
        pitfall: 'Cố gọi `JSON.parse("[DONE]")` sẽ nổ SyntaxError ở đúng token cuối cùng của mọi câu trả lời!',
        localComplexity: 'O(Total Bytes)',
      },
    ],
    realWorldMappings: [
      { system: 'OpenAI SDK / Anthropic SDK / Vercel AI SDK', whereUsed: 'Streaming Chat & Tool-Call Delta Parser', detail: 'Tái lắp ráp từng token text và từng mảnh JSON của `tool_calls.arguments` theo thời gian thực.' },
    ],
    followUps: [
      { question: 'Nếu luồng byte là UTF-8 tiếng Việt (1 ký tự = 3 byte) bị cắt đôi giữa 3 byte đó khi đọc `Uint8Array`?', direction: 'Bắt buộc dùng `new TextDecoder().decode(bytes, { stream: true })` — cờ `{ stream: true }` giữ lại các byte UTF-8 dở dang cho chunk kế tiếp để không sinh ký tự lỗi ``!' },
    ],
    testCases: [
      { id: 'sse-t1', name: 'Xé lẻ JSON qua nhiều chunk + 2 event dính liền + [DONE]', inputLabel: '4 mảnh TCP cắt ngang tùy ý', expectedLabel: '["Xin ", "chào", "!"]', verifyScript: `const p=new SSETokenParser(); const out=[...p.feed(': ping\\n\\ndata: {"del'), ...p.feed('ta":"Xin "}\\n\\ndata: {"delta":"chào"}\\n'), ...p.feed('\\ndata: {"delta":"!"}\\r\\n\\r\\ndata: [DONE]\\n\\ndata: {"delta":"ignored"}\\n\\n')]; return { pass: JSON.stringify(out)==='["Xin ","chào","!"]', actual: JSON.stringify(out), expected: '["Xin ","chào","!"]' };` },
    ],
  },
];
