import type { CodingProblem } from '../types';

export const DSA_PROBLEMS_PART2: CodingProblem[] = [
  {
    id: 'two-sum-complement',
    number: 7,
    track: 'dsa',
    topic: 'Arrays & Hashing',
    title: 'Two Sum (Single-Pass Complement)',
    subtitle: 'Tìm cặp chỉ số có tổng bằng target trong đúng 1 lượt duyệt O(N)',
    difficulty: 'Easy',
    companies: ['Google', 'Meta', 'Amazon', 'Apple'],
    primaryPattern: 'Hash Map Complement Lookup (One-Pass)',
    techniques: ['Hash Map', 'Complement Math (target - x)', 'One-Pass Lookback'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 12,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `nums` và số nguyên `target`. Trả về chỉ số `[i, j]` của 2 phần tử sao cho `nums[i] + nums[j] === target`. Mỗi đầu vào có đúng 1 nghiệm và không được dùng cùng một phần tử 2 lần.',
    realContext:
      'Mẫu "Complement Lookup" là bước nền của **Hash Join** trong cơ sở dữ liệu quan hệ (PostgreSQL/Spark) khi nối 2 bảng lớn trong O(N + M) thay vì Nested Loop O(N×M).',
    constraints: ['2 <= nums.length <= 10^4', 'Không dùng 2 vòng lặp lồng nhau O(N^2)'],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: '[0, 1]', explanation: 'nums[0] + nums[1] = 2 + 7 = 9.' },
      { input: 'nums = [3, 3], target = 6', output: '[0, 1]', explanation: 'Kiểm tra complement TRƯỚC khi lưu vào Map giúp xử lý đúng 2 số giống nhau.' },
    ],
    signals: [
      { trigger: 'Tìm cặp `a + b = target` trên mảng CHƯA sắp xếp', meaning: 'Đổi phép tìm kiếm `b = target - a` từ quét O(N) sang tra cứu O(1).', leadsTo: 'Hash Map lưu `{ giá trị -> index đã đi qua }`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Brute Force', approach: '2 vòng lặp kiểm tra mọi cặp (i, j).', timeComplexity: 'O(N²)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Quá chậm khi mảng lớn.' },
      { stage: 'Bước 2 — One-Pass Hash Map (Optimal)', approach: 'Duyệt từng phần tử `x`, tìm `target - x` trong Map các phần tử đứng TRƯỚC nó rồi mới lưu `x`.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: '1 lượt duyệt duy nhất, không bao giờ tự ghép 1 phần tử với chính nó.', isOptimal: true },
    ],
    starterCode: `function twoSum(nums, target) {\n  // Dùng Map lưu giá trị đã đi qua -> index\n  \n}`,
    referenceSolution: `function twoSum(nums, target) {
  const seen = new Map();

  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) {
      return [seen.get(need), i];
    }
    seen.set(nums[i], i);
  }

  return [];
}`,
    xrayAnnotations: [
      {
        id: 'ts-1',
        startLine: 2,
        endLine: 2,
        title: 'Bảng băm Lưu Quá khứ (Past-Index Table)',
        badge: 'Hash Map',
        color: 'cyan',
        mustUnderstand: 'Thay vì tìm "số đứng sau nào cộng với tôi bằng target", hãy đảo góc nhìn: "số bù `need = target - x` có **đã xuất hiện ở quá khứ** chưa?"',
        dryRunTrace: 'Với `[2, 7, 11], target=9`: sau bước i=0, `seen = { 2 -> 0 }`.',
        whatIsUsed: '`new Map()` ánh xạ `number -> index`.',
        methodApplied: 'Space-Time Tradeoff: đánh đổi O(N) RAM để giảm thời gian tra cứu từ O(N) xuống O(1).',
        whyHere: 'Cần trả về **chỉ số (index)** chứ không chỉ boolean -> dùng `Map` thay vì `Set`.',
        pitfall: 'Lưu hết vào Map trước trong vòng lặp 1 rồi tra lại dễ dính bẫy dùng lại chính index `i` với `[3, 2, 4], target=6`.',
        localComplexity: 'O(N) space',
      },
      {
        id: 'ts-2',
        startLine: 4,
        endLine: 10,
        title: 'Kiểm tra Complement TRƯỚC khi Ghi (Lookback Order)',
        badge: 'Check-Before-Set',
        color: 'emerald',
        mustUnderstand: 'Thứ tự **Check `seen.has(need)` trước, `seen.set(...)` sau** tự động giải quyết 2 bài toán cùng lúc: (1) không tự ghép với chính mình, (2) xử lý chuẩn cặp số trùng như `[3, 3], target = 6`!',
        dryRunTrace: '`[3, 3], target=6`: i=0 thấy `need=3` chưa có -> lưu `3->0`. i=1 thấy `need=3` ĐÃ CÓ ở index 0 -> trả `[0, 1]`!',
        whatIsUsed: 'Tính `const need = target - nums[i]` -> `seen.has(need)` -> `seen.set(nums[i], i)`.',
        methodApplied: 'Single-Pass Online Lookup.',
        whyHere: 'Dừng ngay lập tức khi tìm thấy nghiệm đầu tiên mà không cần quét phần còn lại của mảng.',
        pitfall: 'Đặt `seen.set` trước `if (seen.has(need))` sẽ làm `nums=[3,2,4], target=6` trả sai `[0, 0]`.',
        localComplexity: 'O(1) mỗi bước -> tổng O(N)',
      },
    ],
    realWorldMappings: [
      { system: 'PostgreSQL / Spark SQL', whereUsed: 'Hash Join Build & Probe Phase', detail: 'Xây bảng băm từ bảng nhỏ rồi quét bảng lớn tìm khóa khớp trong O(1).' },
    ],
    followUps: [
      { question: 'Nếu mảng ĐÃ được sắp xếp tăng dần, bạn có cần O(N) bộ nhớ không?', direction: 'Không! Dùng Two Pointers `left=0, right=n-1` đạt O(N) thời gian và O(1) bộ nhớ.' },
    ],
    testCases: [
      { id: 'ts-t1', name: 'Test chuẩn', inputLabel: '[2,7,11,15], 9', expectedLabel: '[0,1]', verifyScript: `const a = twoSum([2,7,11,15], 9); return { pass: JSON.stringify(a) === '[0,1]', actual: JSON.stringify(a), expected: '[0,1]' };` },
      { id: 'ts-t2', name: 'Hai số giống nhau', inputLabel: '[3,3], 6', expectedLabel: '[0,1]', verifyScript: `const a = twoSum([3,3], 6); return { pass: JSON.stringify(a) === '[0,1]', actual: JSON.stringify(a), expected: '[0,1]' };` },
      { id: 'ts-t3', name: 'Số âm & không tự ghép chính nó', inputLabel: '[3,2,4], 6 & [-3,4,3,90], 0', expectedLabel: '[1,2] & [0,2]', hidden: true, verifyScript: `const a1 = twoSum([3,2,4], 6); const a2 = twoSum([-3,4,3,90], 0); return { pass: JSON.stringify(a1)==='[1,2]' && JSON.stringify(a2)==='[0,2]', actual: JSON.stringify([a1,a2]), expected: '[[1,2],[0,2]]' };` },
    ],
  },
  {
    id: 'group-anagrams',
    number: 8,
    track: 'dsa',
    topic: 'Arrays & Hashing',
    title: 'Group Anagrams',
    subtitle: 'Nhóm các từ đảo chữ bằng chữ ký tần suất O(N · K)',
    difficulty: 'Medium',
    companies: ['Amazon', 'Meta', 'Google', 'Uber'],
    primaryPattern: 'Canonical Signature Key + Hash Map Grouping',
    techniques: ['26-Bucket Frequency Signature', 'Avoid O(K log K) Sort', 'Map<Signature, Group[]>'],
    timeComplexity: 'O(N · K)',
    spaceComplexity: 'O(N · K)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng chuỗi `strs` (chỉ gồm chữ cái thường `a-z`). Hãy gom tất cả các từ là **anagram** (đảo thứ tự chữ cái của nhau, ví dụ `"eat"`, `"tea"`, `"ate"`) vào cùng một nhóm.',
    realContext:
      'Kỹ thuật tạo **Canonical Key / Fingerprint** để gom nhóm dữ liệu tương đương được dùng rộng rãi trong Deduplication Pipeline, Normalization ở Search Engine và Cache Key Canonicalization.',
    constraints: ['1 <= strs.length <= 10^4', '0 <= strs[i].length <= 100', 'Chữ cái thường a-z'],
    examples: [
      { input: '["eat","tea","tan","ate","nat","bat"]', output: '[["eat","tea","ate"],["tan","nat"],["bat"]]', explanation: 'Các từ có cùng bảng đếm 26 chữ cái sẽ ra chung 1 chữ ký.' },
    ],
    signals: [
      { trigger: 'Gom nhóm các đối tượng "tương đương" bất kể thứ tự bên trong', meaning: 'Cần một hàm ánh xạ mọi phần tử tương đương về **cùng 1 khóa chuẩn (Canonical Key)**.', leadsTo: 'Vector tần suất 26 chữ cái làm Key cho Hash Map' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Sort từng chuỗi làm Key', approach: 'Sắp xếp ký tự từng chuỗi `word.split("").sort().join("")`.', timeComplexity: 'O(N · K log K)', spaceComplexity: 'O(N · K)', bottleneckOrWin: 'Dễ viết nhưng tốn `log K` cho mỗi chuỗi dài.' },
      { stage: 'Bước 2 — Frequency Signature 26 chữ cái (Optimal)', approach: 'Đếm tần suất 26 chữ cái `a-z` vào mảng cố định và ghép bằng dấu ngăn cách `#`.', timeComplexity: 'O(N · K)', spaceComplexity: 'O(N · K)', bottleneckOrWin: 'Tuyến tính tuyệt đối theo tổng số ký tự!', isOptimal: true },
    ],
    starterCode: `function groupAnagrams(strs) {\n  // Tạo canonical key theo tần suất 26 chữ cái và gom bằng Map\n  \n}`,
    referenceSolution: `function groupAnagrams(strs) {
  const groups = new Map();

  for (const word of strs) {
    const counts = new Int32Array(26);
    for (let i = 0; i < word.length; i++) {
      counts[word.charCodeAt(i) - 97]++;
    }

    const signature = counts.join('#');
    if (!groups.has(signature)) {
      groups.set(signature, []);
    }
    groups.get(signature).push(word);
  }

  return Array.from(groups.values());
}`,
    xrayAnnotations: [
      {
        id: 'ga-1',
        startLine: 4,
        endLine: 8,
        title: 'Đếm tần suất vào Mảng Cố định 26 ô (Bucket Counting)',
        badge: 'Fixed Counting Array',
        color: 'cyan',
        mustUnderstand: 'Hai chuỗi là anagram khi và chỉ khi **vector tần suất 26 chữ cái của chúng giống hệt nhau**. Ta không cần sắp xếp ký tự!',
        dryRunTrace: '`"ate"` và `"eat"` đều tạo mảng `counts[0]=1 (a), counts[4]=1 (e), counts[19]=1 (t)`.',
        whatIsUsed: '`new Int32Array(26)` và độ lệch mã ASCII `word.charCodeAt(i) - 97` (`97` là mã của `\'a\'`).',
        methodApplied: 'Counting Sort Signature (O(K) thay vì O(K log K)).',
        whyHere: 'Mảng TypedArray `Int32Array(26)` cấp phát cực gọn, không tạo rác bộ nhớ.',
        pitfall: 'Nhầm mã ASCII của `\'a\'` (97) với `\'A\'` (65).',
        localComplexity: 'O(K) cho mỗi từ',
      },
      {
        id: 'ga-2',
        startLine: 10,
        endLine: 14,
        title: 'Dấu ngăn cách `#` Chống Va chạm Khóa (Delimiter Safety)',
        badge: 'Collision-Free Key',
        color: 'amber',
        mustUnderstand: 'Tại sao BẮT BUỘC phải `.join("#")` mà không được `.join("")`? Vì `[1, 0, 10]` và `[10, 1, 0]` nếu nối không dấu ngăn cách sẽ cùng thành chuỗi `"1010"` -> **Hash Collision sai kết quả!**',
        dryRunTrace: '`"bbbbbbbbbb"` (10 chữ b) -> `"0#10#0..."`, tách bạch hoàn toàn với `"1#0#..."`.',
        whatIsUsed: '`counts.join("#")` làm key trong `Map<string, string[]>`.',
        methodApplied: 'Unambiguous Serialization (Encoding bất biến không nhập nhằng).',
        whyHere: 'Đảm bảo ánh xạ 1-1 giữa vector tần suất và chuỗi khóa.',
        pitfall: 'Bỏ quên dấu ngăn cách `#` là lỗi kinh điển khi chuỗi dài >= 10 ký tự trùng nhau!',
        localComplexity: 'O(26) = O(1)',
      },
    ],
    realWorldMappings: [
      { system: 'Elasticsearch / Search Indexer', whereUsed: 'Canonical Token Normalization', detail: 'Chuẩn hóa từ khóa về dạng đại diện duy nhất trước khi đánh chỉ mục đảo (Inverted Index).' },
    ],
    followUps: [
      { question: 'Nếu đầu vào có cả ký tự Unicode (tiếng Việt, emoji) không giới hạn 26 chữ cái thì sao?', direction: 'Không dùng mảng 26 được -> quay về `Array.from(word).sort().join("")` hoặc đếm bằng `Map<codePoint, count>` rồi sort key.' },
    ],
    testCases: [
      {
        id: 'ga-t1',
        name: 'Nhóm anagram chuẩn',
        inputLabel: '["eat","tea","tan","ate","nat","bat"]',
        expectedLabel: '3 nhóm [["ate","eat","tea"],["bat"],["nat","tan"]]',
        verifyScript: `
          const res = groupAnagrams(["eat","tea","tan","ate","nat","bat"]);
          const norm = (g) => g.map(a => [...a].sort()).sort((a,b) => a[0].localeCompare(b[0]));
          const act = JSON.stringify(norm(res));
          const exp = JSON.stringify(norm([["eat","tea","ate"],["tan","nat"],["bat"]]));
          return { pass: act === exp, actual: act, expected: exp };
        `,
      },
      {
        id: 'ga-t2',
        name: 'Test bẫy >= 10 ký tự trùng (chống collision)',
        inputLabel: '["bbbbbbbbbb","abbbbbbbbb"]',
        expectedLabel: '2 nhóm tách biệt',
        hidden: true,
        verifyScript: `
          const res = groupAnagrams(["bbbbbbbbbb","abbbbbbbbb"]);
          return { pass: res.length === 2, actual: String(res.length) + " groups", expected: "2 groups" };
        `,
      },
    ],
  },
  {
    id: 'product-except-self',
    number: 9,
    track: 'dsa',
    topic: 'Arrays & Hashing',
    title: 'Product of Array Except Self',
    subtitle: 'Tính tích các phần tử trừ chính nó KHÔNG dùng phép chia, O(1) bộ nhớ phụ',
    difficulty: 'Medium',
    companies: ['Meta', 'Apple', 'Amazon', 'Asana'],
    primaryPattern: 'Prefix × Suffix Accumulation (Two-Pass In-Place)',
    techniques: ['Prefix Product Pass', 'Suffix Running Product', 'O(1) Auxiliary Space', 'No Division (Zero-Safe)'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1) extra',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `nums`, trả về mảng `answer` sao cho `answer[i]` bằng **tích của tất cả các phần tử trong `nums` ngoại trừ `nums[i]`**.\n\n**Bắt buộc**: Chạy trong `O(N)` và **KHÔNG ĐƯỢC dùng phép chia (`/`)** (cũng vì mảng có thể chứa số `0`!). Tối ưu không gian phụ về `O(1)` (không tính mảng `answer` trả về).',
    realContext:
      'Phân tách một phép tính toàn cục thành `(đóng góp bên trái) ⊕ (đóng góp bên phải)` là kỹ thuật lõi của **Prefix/Suffix Scan** trong GPU/Parallel Computing và Distributed Reduce.',
    constraints: ['2 <= nums.length <= 10^5', 'Không dùng phép chia', 'Phải xử lý đúng khi có 1 hoặc >= 2 số 0'],
    examples: [
      { input: 'nums = [1, 2, 3, 4]', output: '[24, 12, 8, 6]', explanation: 'Tại i=1 (giá trị 2): tích trái = 1, tích phải = 3*4 = 12 -> 1*12 = 12.' },
      { input: 'nums = [-1, 1, 0, -3, 3]', output: '[0, 0, 9, 0, 0]', explanation: 'Chỉ vị trí chứa 0 mới có tích khác 0 (= 9); phép chia tổng sẽ vỡ vì chia cho 0.' },
    ],
    signals: [
      { trigger: '"tính toán mọi phần tử ngoại trừ chính vị trí i" + "cấm dùng phép chia"', meaning: 'Mọi thứ trừ `i` chính là `(tất cả bên trái i)` kết hợp `(tất cả bên phải i)`.', leadsTo: '2 lượt quét: Lượt 1 ghi Prefix vào `answer`, Lượt 2 nhân dồn Suffix từ phải sang trái' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng 2 mảng prefix[] và suffix[]', approach: 'Tính trước tích trái và tích phải rồi nhân từng cặp.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Đúng ý tưởng nhưng tốn thêm 2 mảng phụ O(N).' },
      { stage: 'Bước 2 — Ghi Prefix thẳng vào Output + 1 biến `suffix` (Optimal)', approach: 'Dùng chính mảng `answer` lưu tích trái, rồi quét ngược bằng đúng 1 biến số `suffix`.', timeComplexity: 'O(N)', spaceComplexity: 'O(1) extra', bottleneckOrWin: 'Gọn tuyệt đối, tự động xử lý hoàn hảo mọi số 0 mà không cần một dòng `if (x === 0)` nào!', isOptimal: true },
    ],
    starterCode: `function productExceptSelf(nums) {\n  // Lượt 1: Prefix product từ trái -> phải\n  // Lượt 2: Nhân thêm Suffix product từ phải -> trái\n  \n}`,
    referenceSolution: `function productExceptSelf(nums) {
  const n = nums.length;
  const answer = new Array(n).fill(1);

  let prefix = 1;
  for (let i = 0; i < n; i++) {
    answer[i] = prefix;
    prefix *= nums[i];
  }

  let suffix = 1;
  for (let i = n - 1; i >= 0; i--) {
    answer[i] *= suffix;
    suffix *= nums[i];
  }

  return answer;
}`,
    xrayAnnotations: [
      {
        id: 'pes-1',
        startLine: 5,
        endLine: 9,
        title: 'Lượt 1 — Lưu Tích các phần tử Nghiêm ngặt Bên trái `i`',
        badge: 'Left Prefix Pass',
        color: 'cyan',
        mustUnderstand: 'Hiểu rõ **thứ tự gán trước, nhân sau**: `answer[i] = prefix` trước khi `prefix *= nums[i]` đảm bảo `answer[i]` chỉ chứa tích từ `0..i-1` (KHÔNG bao gồm `nums[i]`).',
        dryRunTrace: 'Với `[1,2,3,4]`: sau lượt 1, `answer = [1, 1, 2, 6]`.',
        whatIsUsed: 'Biến tích lũy `prefix = 1` (phần tử đơn vị của phép nhân).',
        methodApplied: 'Exclusive Prefix Scan.',
        whyHere: 'Tận dụng chính mảng `answer` làm bộ nhớ lưu prefix nên tiết kiệm nguyên 1 mảng O(N).',
        pitfall: 'Nhân `prefix *= nums[i]` TRƯỚC khi gán `answer[i]` sẽ bị tính dính cả `nums[i]`.',
        localComplexity: 'O(N) time, O(1) extra space',
      },
      {
        id: 'pes-2',
        startLine: 11,
        endLine: 15,
        title: 'Lượt 2 — Nhân dồn Tích Bên phải từ Cuối về Đầu',
        badge: 'Right Suffix Pass',
        color: 'emerald',
        mustUnderstand: 'Ở lượt ngược, `answer[i]` đang giữ tích bên trái, còn `suffix` giữ tích nghiêm ngặt bên phải `(i+1..n-1)`. Nhân `answer[i] *= suffix` hoàn tất tích toàn mảng trừ `i`!',
        dryRunTrace: '`answer=[1,1,2,6]` -> i=3: `6*1=6`; i=2: `2*4=8`; i=1: `1*12=12`; i=0: `1*24=24` -> `[24,12,8,6]`.',
        whatIsUsed: 'Vòng lặp ngược `i = n - 1` về `0` với biến `suffix = 1`.',
        methodApplied: 'In-Place Suffix Combination.',
        whyHere: 'Giảm bộ nhớ phụ xuống đúng 1 biến nguyên thủy `O(1)` và hoàn toàn miễn nhiễm với số `0`!',
        pitfall: 'Lưu ý `-0` trong JS khi nhân `-1 * 0` (test so sánh nên chuẩn hóa hoặc tránh dùng `Object.is(-0, 0)`).',
        localComplexity: 'O(N) time, O(1) extra space',
      },
    ],
    realWorldMappings: [
      { system: 'CUDA / Parallel Prefix Sum (Blelloch Scan)', whereUsed: 'Exclusive Scan Primitives', detail: 'Kỹ thuật tính tích/tổng loại trừ mà không cần phép nghịch đảo.' },
    ],
    followUps: [
      { question: 'Nếu bài toán cho phép cập nhật 1 phần tử `nums[i]` liên tục và hỏi tích (Dynamic Range Query)?', direction: 'Dùng **Segment Tree** để hỗ trợ cả cập nhật điểm và truy vấn tích loại trừ trong O(log N).' },
    ],
    testCases: [
      { id: 'pes-t1', name: 'Mảng dương chuẩn', inputLabel: '[1,2,3,4]', expectedLabel: '[24,12,8,6]', verifyScript: `const a = productExceptSelf([1,2,3,4]); return { pass: JSON.stringify(a)==='[24,12,8,6]', actual: JSON.stringify(a), expected: '[24,12,8,6]' };` },
      { id: 'pes-t2', name: 'Có 1 số 0 & số âm', inputLabel: '[-1,1,0,-3,3]', expectedLabel: '[0,0,9,0,0]', verifyScript: `const a = productExceptSelf([-1,1,0,-3,3]).map(x => x === 0 ? 0 : x); return { pass: JSON.stringify(a)==='[0,0,9,0,0]', actual: JSON.stringify(a), expected: '[0,0,9,0,0]' };` },
      { id: 'pes-t3', name: 'Có 2 số 0 (tất cả bằng 0)', inputLabel: '[0,4,0]', expectedLabel: '[0,0,0]', hidden: true, verifyScript: `const a = productExceptSelf([0,4,0]).map(x => x === 0 ? 0 : x); return { pass: JSON.stringify(a)==='[0,0,0]', actual: JSON.stringify(a), expected: '[0,0,0]' };` },
    ],
  },
  {
    id: 'subarray-sum-equals-k',
    number: 10,
    track: 'dsa',
    topic: 'Arrays & Hashing',
    title: 'Subarray Sum Equals K',
    subtitle: 'Đếm số mảng con liên tiếp có tổng bằng K (có cả số âm!) bằng Prefix Sum + Hash Map',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'ByteDance', 'Microsoft'],
    primaryPattern: 'Prefix Sum + Frequency Hash Map',
    techniques: ['Prefix Sum Invariant', 'Frequency Map', 'Seed { 0 -> 1 }', 'Handles Negative Numbers'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `nums` (CÓ THỂ CHỨA SỐ ÂM VÀ SỐ 0) và số nguyên `k`. Trả về **tổng số mảng con liên tiếp** có tổng đúng bằng `k`.\n\n**Bẫy cực lớn trong phỏng vấn**: Rất nhiều ứng viên nhào vào dùng Sliding Window ngay khi thấy chữ "mảng con liên tiếp" — nhưng **Sliding Window CHẾT HẲN khi có số âm** vì tổng không còn đơn điệu nữa!',
    realContext:
      'Prefix Sum + Hash Map xuất hiện trong phát hiện chuỗi giao dịch cân bằng (zero-sum / fraud detection), phân tích chuỗi chênh lệch tín hiệu và truy vấn tổng đoạn nhanh.',
    constraints: ['1 <= nums.length <= 2 * 10^4', '-1000 <= nums[i] <= 1000 (CÓ SỐ ÂM!)'],
    examples: [
      { input: 'nums = [1, 1, 1], k = 2', output: '2', explanation: '[1,1] ở (0..1) và (1..2).' },
      { input: 'nums = [1, -1, 0], k = 0', output: '3', explanation: '[1,-1], [0], và [1,-1,0] đều có tổng bằng 0.' },
    ],
    signals: [
      { trigger: '"đếm mảng con liên tiếp có tổng bằng K" + **có số âm**', meaning: 'Vì có số âm nên mở rộng cửa sổ có thể làm tổng GIẢM -> Sliding Window mất tính đơn điệu!', leadsTo: 'Prefix Sum + Hash Map đếm tần suất `prefixSum - k`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Brute Force O(N²)', approach: 'Duyệt mọi điểm đầu i và cộng dồn j = i..n-1.', timeComplexity: 'O(N²)', spaceComplexity: 'O(1)', bottleneckOrWin: 'TLE với N = 20,000.' },
      { stage: 'Bước 2 — Prefix Sum + Frequency Map (Optimal)', approach: 'Biến `sum(i..j) === k` thành `prefix[j] - prefix[i-1] === k` <=> tìm số lần `prefix[j] - k` đã xuất hiện trước đó.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Chính xác tuyệt đối kể cả với số âm và số 0!', isOptimal: true },
    ],
    starterCode: `function subarraySum(nums, k) {\n  // Dùng Prefix Sum + Map đếm tần suất (nhớ seed Map với 0 -> 1!)\n  \n}`,
    referenceSolution: `function subarraySum(nums, k) {
  const prefixFreq = new Map([[0, 1]]);
  let runningSum = 0;
  let count = 0;

  for (const num of nums) {
    runningSum += num;
    const neededPrefix = runningSum - k;
    if (prefixFreq.has(neededPrefix)) {
      count += prefixFreq.get(neededPrefix);
    }
    prefixFreq.set(runningSum, (prefixFreq.get(runningSum) ?? 0) + 1);
  }

  return count;
}`,
    xrayAnnotations: [
      {
        id: 'ssk-1',
        startLine: 2,
        endLine: 4,
        title: 'Khởi tạo Hạt giống `Map([[0, 1]])` (Empty Prefix Seed)',
        badge: 'Base Case Seed',
        color: 'rose',
        mustUnderstand: 'Tại sao phải nhét sẵn `0 -> 1` vào Map trước khi chạy? Vì khi mảng con bắt đầu **ngay từ index 0** có `runningSum === k`, ta cần `neededPrefix = runningSum - k = 0` phải được tính là **1 nghiệm hợp lệ**!',
        dryRunTrace: 'Với `nums=[3], k=3`: `runningSum=3`, `neededPrefix=0` -> tìm thấy `prefixFreq.get(0)=1` -> `count=1`!',
        whatIsUsed: '`new Map([[0, 1]])` lưu `{ giá trị prefixSum -> số lần đã xuất hiện }`.',
        methodApplied: 'Prefix-0 Identity Seed.',
        whyHere: 'Loại bỏ hoàn toàn nhánh `if (runningSum === k) count++` rời rạc.',
        pitfall: 'Quên khởi tạo `[0, 1]` sẽ mất toàn bộ các mảng con bắt đầu từ index 0!',
        localComplexity: 'O(N) bộ nhớ',
      },
      {
        id: 'ssk-2',
        startLine: 6,
        endLine: 13,
        title: 'Công thức Toán học `prefix[j] - prefix[i-1] = k` & Thứ tự Đếm-Trước-Ghi-Sau',
        badge: 'Prefix Equation',
        color: 'cyan',
        mustUnderstand: 'Hiểu phương trình cốt lõi: tổng đoạn `[i..j]` là `prefix[j] - prefix[i-1]`. Vậy muốn kết thúc tại `j` tạo tổng `k`, ta chỉ cần hỏi: **có bao nhiêu vị trí quá khứ có prefix bằng `runningSum - k`?**',
        dryRunTrace: 'Với `[1, -1, 0], k=0`: sum=1 (need 1->0, map{0:1,1:1}); sum=0 (need 0->+1, map{0:2,1:1}); sum=0 (need 0->+2, tổng=3)!',
        whatIsUsed: '`count += prefixFreq.get(runningSum - k)` TRƯỚC khi tăng tần suất `runningSum`.',
        methodApplied: 'Running Prefix Sum + Hash Frequency Accumulation.',
        whyHere: 'Phải cộng `count` TRƯỚC khi ghi `runningSum` vào Map để khi `k = 0`, phần tử hiện tại không tự đếm chính nó thành mảng rỗng!',
        pitfall: 'Đảo ngược thứ tự ghi trước rồi mới đếm sẽ hỏng hoàn toàn khi `k === 0`!',
        localComplexity: 'O(1) mỗi phần tử -> O(N)',
      },
    ],
    realWorldMappings: [
      { system: 'Financial Ledger & Anomaly Detection', whereUsed: 'Zero-Sum / Target Window Matching', detail: 'Tìm nhanh các chuỗi giao dịch bù trừ nhau về 0 trong sổ cái có cả ghi nợ (âm) và ghi có (dương).' },
    ],
    followUps: [
      { question: 'Khi nào dùng Sliding Window, khi nào bắt buộc dùng Prefix Sum + Hash Map?', direction: 'Mảng toàn số dương (tổng đơn điệu) -> Sliding Window O(1) space. Có số âm -> Bắt buộc Prefix Sum + Map O(N) space!' },
    ],
    testCases: [
      { id: 'ssk-t1', name: 'Mảng dương lặp', inputLabel: '[1,1,1], k=2', expectedLabel: '2', verifyScript: `const a = subarraySum([1,1,1], 2); return { pass: a===2, actual: String(a), expected: '2' };` },
      { id: 'ssk-t2', name: 'Có số âm và k = 0', inputLabel: '[1,-1,0], k=0', expectedLabel: '3', verifyScript: `const a = subarraySum([1,-1,0], 0); return { pass: a===3, actual: String(a), expected: '3' };` },
      { id: 'ssk-t3', name: 'Nhiều tổng âm dương đan xen', inputLabel: '[3,4,7,2,-3,1,4,2], k=7', expectedLabel: '4', hidden: true, verifyScript: `const a = subarraySum([3,4,7,2,-3,1,4,2], 7); return { pass: a===4, actual: String(a), expected: '4' };` },
    ],
  },
  {
    id: 'longest-consecutive-sequence',
    number: 11,
    track: 'dsa',
    topic: 'Arrays & Hashing',
    title: 'Longest Consecutive Sequence',
    subtitle: 'Tìm dãy số liên tiếp dài nhất trong O(N) không cần sắp xếp',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Amazon', 'Bloomberg'],
    primaryPattern: 'Hash Set + Sequence-Start Guard (Amortized O(N))',
    techniques: ['Hash Set O(1) Lookup', 'Only Expand From Root (`!set.has(x - 1)`)', 'Amortized O(N) Proof'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 20,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng số nguyên chưa sắp xếp `nums`. Tìm độ dài của dãy các phần tử có giá trị **liên tiếp nhau** (ví dụ `1, 2, 3, 4` bất kể vị trí trong mảng) dài nhất. **Yêu cầu bắt buộc: Time Complexity O(N)** (không được sort O(N log N)!).',
    realContext:
      'Ý tưởng "chỉ mở rộng từ phần tử đầu chuỗi" là nền tảng để gom các dải ID/IP/timestamp liên tiếp thành các range nén trong hệ thống log & storage.',
    constraints: ['0 <= nums.length <= 10^5', 'Bắt buộc O(N) thời gian'],
    examples: [
      { input: 'nums = [100, 4, 200, 1, 3, 2]', output: '4', explanation: 'Dãy liên tiếp dài nhất là [1, 2, 3, 4] có độ dài 4.' },
    ],
    signals: [
      { trigger: '"mảng chưa sắp xếp" + "dãy giá trị liên tiếp" + "bắt buộc O(N)"', meaning: 'Không được sort! Phải tra cứu `x+1` trong O(1) nhưng tránh đếm lại một chuỗi nhiều lần.', leadsTo: 'Hash Set + Chỉ bắt đầu đếm nếu `!set.has(x - 1)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Sort rồi quét', approach: 'Sort mảng rồi đếm đoạn liên tiếp (bỏ qua trùng).', timeComplexity: 'O(N log N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Vi phạm yêu cầu O(N).' },
      { stage: 'Bước 2 — Hash Set + Sequence-Start Guard (Optimal)', approach: 'Đưa toàn bộ số vào Set. Chỉ mở rộng `x, x+1, x+2...` khi `x - 1` KHÔNG nằm trong Set.', timeComplexity: 'O(N) Amortized', spaceComplexity: 'O(N)', bottleneckOrWin: 'Mỗi số được vòng `while` thăm tối đa ĐÚNG 1 LẦN -> tổng cộng O(2N) = O(N)!', isOptimal: true },
    ],
    starterCode: `function longestConsecutive(nums) {\n  // Dùng Set và chỉ đếm từ phần tử đầu dãy (!set.has(num - 1))\n  \n}`,
    referenceSolution: `function longestConsecutive(nums) {
  const numSet = new Set(nums);
  let best = 0;

  for (const num of numSet) {
    if (numSet.has(num - 1)) continue;

    let current = num;
    let streak = 1;
    while (numSet.has(current + 1)) {
      current++;
      streak++;
    }
    best = Math.max(best, streak);
  }

  return best;
}`,
    xrayAnnotations: [
      {
        id: 'lcs-1',
        startLine: 2,
        endLine: 5,
        title: 'Khử trùng bằng `Set` & Duyệt trên `numSet`',
        badge: 'Deduplicated Set',
        color: 'cyan',
        mustUnderstand: 'Duyệt `for (const num of numSet)` thay vì `for (const num of nums)` là một tối ưu cực tinh tế: nếu mảng có 100,000 số `1` giống nhau, duyệt trên `nums` sẽ chạy vòng `while` lặp lại 100,000 lần gây O(N²)!',
        dryRunTrace: '`[1,1,1,2,3]` -> `numSet = {1, 2, 3}`, chỉ chạy vòng `while` đúng 1 lần từ `1`.',
        whatIsUsed: '`new Set(nums)` để vừa khử trùng vừa tra cứu O(1).',
        methodApplied: 'Deduplication + O(1) Membership Oracle.',
        whyHere: 'Bảo vệ thuật toán khỏi test case nhiều phần tử trùng nhau.',
        pitfall: 'Lặp trên `nums` gốc thay vì `numSet` sẽ bị TLE khi đầu vào có hàng vạn điểm đầu trùng lặp!',
        localComplexity: 'O(N) time & space',
      },
      {
        id: 'lcs-2',
        startLine: 6,
        endLine: 15,
        title: 'Cổng Chặn Đầu Chuỗi (`if (numSet.has(num - 1)) continue`)',
        badge: 'Root-Only Expansion',
        color: 'amber',
        mustUnderstand: 'Đây là dòng biến O(N²) thành O(N)! Nếu `num - 1` tồn tại, `num` chắc chắn nằm giữa một chuỗi nào đó -> **bỏ qua ngay**, chờ đến khi gặp đúng gốc đầu chuỗi mới đếm một lèo.',
        dryRunTrace: 'Với `{100, 4, 200, 1, 3, 2}`: số 4, 3, 2 đều bị `continue`. Chỉ 100 (len=1), 200 (len=1), và 1 (1->2->3->4, len=4) được chạy `while`!',
        whatIsUsed: 'Điều kiện `if (numSet.has(num - 1)) continue;` kết hợp vòng `while (numSet.has(current + 1))`.',
        methodApplied: 'Amortized Linear Partitioning: chia tập hợp thành các chuỗi rời nhau không giao cắt.',
        whyHere: 'Chứng minh trước interviewer: mỗi phần tử xuất hiện trong tối đa 1 vòng `for` và 1 bước `while` -> tổng <= 2N phép tra Set = O(N).',
        pitfall: 'Quên dòng chặn `num - 1` sẽ biến thuật toán về O(N²) ngay lập tức.',
        localComplexity: 'Amortized O(N) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'Time-Series DB / TCP SACK', whereUsed: 'Contiguous Range Coalescing', detail: 'Gộp các số thứ tự gói tin hoặc timestamp liên tiếp thành khoảng `[start, end]`.' },
    ],
    followUps: [
      { question: 'Nếu các số được stream đến từng cái một (online), làm sao duy trì chuỗi liên tiếp dài nhất?', direction: 'Dùng **Union-Find (Disjoint Set Union)** hoặc HashMap lưu độ dài biên `[left..right]` để gộp 2 đoạn kề nhau trong O(1).' },
    ],
    testCases: [
      { id: 'lcs-t1', name: 'Test chuẩn', inputLabel: '[100,4,200,1,3,2]', expectedLabel: '4', verifyScript: `const a = longestConsecutive([100,4,200,1,3,2]); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'lcs-t2', name: 'Nhiều số trùng & số âm', inputLabel: '[0,3,7,2,5,8,4,6,0,1,-1]', expectedLabel: '10', verifyScript: `const a = longestConsecutive([0,3,7,2,5,8,4,6,0,1,-1]); return { pass: a===10, actual: String(a), expected: '10' };` },
      { id: 'lcs-t3', name: 'Mảng rỗng', inputLabel: '[]', expectedLabel: '0', hidden: true, verifyScript: `const a = longestConsecutive([]); return { pass: a===0, actual: String(a), expected: '0' };` },
    ],
  },
  {
    id: 'container-with-most-water',
    number: 12,
    track: 'dsa',
    topic: 'Two Pointers',
    title: 'Container With Most Water',
    subtitle: 'Chọn 2 vách chứa nhiều nước nhất bằng Greedy Two Pointers',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Amazon', 'Goldman Sachs'],
    primaryPattern: 'Greedy Converging Two Pointers (Bottleneck Elimination)',
    techniques: ['Two Pointers', 'Greedy Proof by Contradiction', 'O(1) Space'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng `height` gồm `n` vách thẳng đứng. Chọn 2 vách `(left, right)` cùng trục hoành tạo thành bể chứa sao cho diện tích `(right - left) * min(height[left], height[right])` là **lớn nhất**.',
    realContext:
      'Minh họa hoàn hảo cho kỹ thuật **Search Space Pruning** (cắt tỉa không gian tìm kiếm O(N²) về O(N)) dựa trên chứng minh phản chứng tham lam.',
    constraints: ['2 <= n <= 10^5', '0 <= height[i] <= 10^4'],
    examples: [
      { input: 'height = [1,8,6,2,5,4,8,3,7]', output: '49', explanation: 'Giữa vách 8 (i=1) và vách 7 (i=8): rộng 7 * cao min(8,7) = 49.' },
    ],
    signals: [
      { trigger: 'Tối ưu hóa tích `(khoảng cách giữa 2 đầu) * min(2 đầu)`', meaning: 'Bắt đầu với khoảng cách RỘNG NHẤT `(0, n-1)`. Khi thu hẹp chiều rộng, cách DUY NHẤT để tăng diện tích là tìm vách CAO HƠN thay cho vách thấp hơn!', leadsTo: 'Converging Two Pointers — luôn dịch vách THẤP hơn' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Thử mọi cặp (i, j)', approach: '2 vòng lặp tính diện tích từng cặp.', timeComplexity: 'O(N²)', spaceComplexity: 'O(1)', bottleneckOrWin: 'TLE với N = 100,000.' },
      { stage: 'Bước 2 — Greedy Two Pointers (Optimal)', approach: 'Đặt `left=0, right=n-1`. Tính diện tích, rồi luôn dịch con trỏ ở vách thấp hơn vào trong.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Loại bỏ toàn bộ các cặp chắc chắn tệ hơn chỉ trong 1 phép so sánh!', isOptimal: true },
    ],
    starterCode: `function maxArea(height) {\n  // Bắt đầu từ 2 đầu rộng nhất, luôn dịch vách thấp hơn\n  \n}`,
    referenceSolution: `function maxArea(height) {
  let left = 0;
  let right = height.length - 1;
  let best = 0;

  while (left < right) {
    const width = right - left;
    const minH = Math.min(height[left], height[right]);
    best = Math.max(best, width * minH);

    if (height[left] < height[right]) {
      left++;
    } else {
      right--;
    }
  }

  return best;
}`,
    xrayAnnotations: [
      {
        id: 'cwm-1',
        startLine: 2,
        endLine: 9,
        title: 'Khởi tạo Bể Rộng nhất & Công thức Diện tích',
        badge: 'Max Width Start',
        color: 'cyan',
        mustUnderstand: 'Tại sao bắt đầu từ `0` và `n - 1`? Vì ta muốn cực đại hóa 2 yếu tố đối nghịch là `width` và `minH`. Bắt đầu ở `width` lớn nhất giúp ta kiểm soát việc giảm `width` một cách có hệ thống.',
        dryRunTrace: '`[1,8,6,2,5,4,8,3,7]`: bắt đầu `(0,8)` -> `width=8, minH=1, area=8`.',
        whatIsUsed: '`left = 0`, `right = height.length - 1`, `width * Math.min(height[left], height[right])`.',
        methodApplied: 'Boundary Initialization.',
        whyHere: 'Đặt trạng thái nền chuẩn cho quá trình thu hẹp tìm kiếm.',
        pitfall: 'Nhầm công thức diện tích với Trapping Rain Water (bài này không bị trừ các cột ở giữa).',
        localComplexity: 'O(1) space',
      },
      {
        id: 'cwm-2',
        startLine: 11,
        endLine: 15,
        title: 'Chứng minh Phản chứng: Tại sao LUÔN bỏ vách Thấp hơn?',
        badge: 'Greedy Pruning Proof',
        color: 'amber',
        mustUnderstand: 'Giả sử `height[left] < height[right]`. Nếu ta giữ `left` và dịch `right` vào trong: chiều rộng GIẢM, mà chiều cao tối đa vẫn bị chặn bởi `height[left]` -> **100% mọi cặp khác với `left` đều nhỏ hơn diện tích hiện tại!** Do đó ta có thể loại bỏ hoàn toàn `left` (`left++`) mà không mất nghiệm tối ưu.',
        dryRunTrace: 'Tại `(0,8)`: `height[0]=1 < height[8]=7` -> bỏ 0, sang `(1,8)` đạt ngay `7 * 7 = 49`!',
        whatIsUsed: '`if (height[left] < height[right]) left++; else right--;`.',
        methodApplied: 'Greedy Elimination (Cắt bỏ nguyên 1 hàng/cột của ma trận cặp O(N²)).',
        whyHere: 'Trong phỏng vấn Big Tech, interviewer LUÔN hỏi: "Chứng minh cho tôi xem vì sao dịch vách thấp hơn không bỏ sót đáp án?" — câu chứng minh trên chính là chìa khóa Pass!',
        pitfall: 'Nếu `height[left] === height[right]`, dịch bên nào cũng đúng (vì muốn tăng diện tích bắt buộc phải đổi CẢ HAI vách cao hơn).',
        localComplexity: 'O(N) tổng cộng',
      },
    ],
    realWorldMappings: [
      { system: 'Optimization & Resource Allocation', whereUsed: 'Bottleneck-Guided Pruning', detail: 'Tối ưu hóa cặp tài nguyên bị giới hạn bởi thành phần yếu nhất (min-constraint).' },
    ],
    followUps: [
      { question: 'So sánh bài này với Trapping Rain Water?', direction: 'Bài này chỉ chọn ĐÚNG 2 vách tạo 1 bể lớn nhất (Greedy Two Pointers); Trapping Rain Water tính tổng nước đọng trên TẤT CẢ cột bên trong.' },
    ],
    testCases: [
      { id: 'cwm-t1', name: 'Biểu đồ chuẩn', inputLabel: '[1,8,6,2,5,4,8,3,7]', expectedLabel: '49', verifyScript: `const a = maxArea([1,8,6,2,5,4,8,3,7]); return { pass: a===49, actual: String(a), expected: '49' };` },
      { id: 'cwm-t2', name: '2 cột bằng nhau', inputLabel: '[1,1]', expectedLabel: '1', verifyScript: `const a = maxArea([1,1]); return { pass: a===1, actual: String(a), expected: '1' };` },
      { id: 'cwm-t3', name: 'Hai vách cực cao ở giữa', inputLabel: '[1,2,100,100,2,1]', expectedLabel: '100', hidden: true, verifyScript: `const a = maxArea([1,2,100,100,2,1]); return { pass: a===100, actual: String(a), expected: '100' };` },
    ],
  },
  {
    id: 'three-sum-unique',
    number: 13,
    track: 'dsa',
    topic: 'Two Pointers',
    title: '3Sum (Unique Triplets)',
    subtitle: 'Tìm mọi bộ 3 số có tổng bằng 0 KHÔNG TRÙNG LẶP bằng Sort + Two Pointers',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Google', 'Microsoft'],
    primaryPattern: 'Sort + Anchor Element + Two Pointers + Duplicate Skipping',
    techniques: ['Numeric Sort Comparator', 'Early Break (`nums[i] > 0`)', 'Triplet Deduplication Without Set'],
    timeComplexity: 'O(N²)',
    spaceComplexity: 'O(1) extra',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `nums`. Tìm **tất cả các bộ 3 duy nhất** `[nums[i], nums[j], nums[k]]` (`i != j != k`) sao cho tổng bằng `0`. Kết quả KHÔNG được chứa bộ 3 trùng lặp (ví dụ `[-1, 0, 1]` chỉ xuất hiện 1 lần).',
    realContext:
      'Mẫu "Sort + Fix One + Two Pointers" là chuẩn mực chung để giải toàn bộ họ bài **k-Sum** (3Sum, 3Sum Closest, 4Sum) mà không tốn bộ nhớ lưu chuỗi hash khử trùng.',
    constraints: ['3 <= nums.length <= 3000', 'Không dùng Set<string> hacky để khử trùng'],
    examples: [
      { input: 'nums = [-1, 0, 1, 2, -1, -4]', output: '[[-1,-1,2],[-1,0,1]]', explanation: 'Sau khi sort thành [-4,-1,-1,0,1,2], ta bỏ qua số -1 trùng ở anchor và con trỏ.' },
    ],
    signals: [
      { trigger: 'Tìm bộ 3 (hoặc k số) có tổng cố định + **không được trùng lặp bộ nghiệm**', meaning: 'Sắp xếp mảng đưa mọi số giống nhau đứng cạnh nhau -> khử trùng bằng đúng 1 dòng `if (nums[i] === nums[i-1]) continue`!', leadsTo: 'Sort O(N log N) + Cố định `i` + Two Pointers `(left, right)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — 3 vòng lặp + Set<string>', approach: 'Thử mọi bộ 3 rồi sort & stringify vào Set.', timeComplexity: 'O(N³)', spaceComplexity: 'O(N²)', bottleneckOrWin: 'Quá chậm và tốn RAM.' },
      { stage: 'Bước 2 — Sort + Anchor + Two Pointers (Optimal)', approach: 'Sort tăng dần -> cố định `nums[i]` -> tìm 2 số còn lại có tổng `-nums[i]` bằng `left/right` + bỏ qua phần tử trùng.', timeComplexity: 'O(N²)', spaceComplexity: 'O(1) extra', bottleneckOrWin: 'Giảm 1 bậc độ phức tạp và khử trùng hoàn hảo tại chỗ!', isOptimal: true },
    ],
    starterCode: `function threeSum(nums) {\n  // Nhớ: trong JS phải viết .sort((a, b) => a - b)!\n  \n}`,
    referenceSolution: `function threeSum(nums) {
  nums.sort((a, b) => a - b);
  const res = [];

  for (let i = 0; i < nums.length - 2; i++) {
    if (nums[i] > 0) break;
    if (i > 0 && nums[i] === nums[i - 1]) continue;

    let left = i + 1;
    let right = nums.length - 1;

    while (left < right) {
      const sum = nums[i] + nums[left] + nums[right];
      if (sum === 0) {
        res.push([nums[i], nums[left], nums[right]]);
        left++;
        right--;
        while (left < right && nums[left] === nums[left - 1]) left++;
        while (left < right && nums[right] === nums[right + 1]) right--;
      } else if (sum < 0) {
        left++;
      } else {
        right--;
      }
    }
  }

  return res;
}`,
    xrayAnnotations: [
      {
        id: '3s-1',
        startLine: 2,
        endLine: 7,
        title: 'Sắp xếp Số học, Cắt nhánh Sớm & Khử trùng Anchor `i`',
        badge: 'Sort & Anchor Guard',
        color: 'cyan',
        mustUnderstand: 'Ba điều phải nắm ở đầu vòng ngoài: (1) JS `.sort()` mặc định sắp theo **chữ cái** (`-4` đứng sau `-1`? sai với `-10, -2`!) nên BẮT BUỘC truyền `(a, b) => a - b`; (2) Nếu `nums[i] > 0`, vì mảng tăng dần nên mọi số sau đều dương -> tổng không thể bằng 0 -> `break`; (3) Nếu `nums[i] === nums[i-1]`, mọi nghiệm với giá trị này đã tìm hết ở lượt trước -> `continue`!',
        dryRunTrace: '`[-4,-1,-1,0,1,2]`: i=1 (`-1`) tìm ra `[-1,-1,2]` và `[-1,0,1]`. Sang i=2 (`-1`) bị bỏ qua để không trùng.',
        whatIsUsed: '`nums.sort((a,b) => a - b)`, `if (nums[i] > 0) break`, `if (i > 0 && nums[i] === nums[i-1]) continue`.',
        methodApplied: 'Sorting Canonicalization + Outer Deduplication.',
        whyHere: 'Loại bỏ hoàn toàn bộ nghiệm trùng từ gốc mà không cần Hash Set.',
        pitfall: 'Viết `if (nums[i] === nums[i + 1]) continue` là SAI vì sẽ bỏ qua bộ nghiệm hợp lệ chứa 2 số giống nhau như `[-1, -1, 2]`!',
        localComplexity: 'O(N log N) sort',
      },
      {
        id: '3s-2',
        startLine: 12,
        endLine: 25,
        title: 'Two Pointers Tìm Cặp Bù & Khử trùng Nội bộ `(left, right)`',
        badge: 'Inner Two Pointers',
        color: 'amber',
        mustUnderstand: 'Khi `sum === 0`, ta ghi nghiệm rồi dịch CẢ HAI con trỏ và **lướt qua toàn bộ các số trùng tiếp theo** trên cả `left` và `right` để không sinh ra cùng một bộ 3 lần thứ 2!',
        dryRunTrace: 'Với `[-2, 0, 0, 2, 2]`: ghi `[-2, 0, 2]`, sau đó `left` nhảy qua số `0` thứ 2 và `right` nhảy qua số `2` thứ 2.',
        whatIsUsed: 'Vòng `while (left < right)` điều chỉnh `left++` khi `sum < 0`, `right--` khi `sum > 0`.',
        methodApplied: 'Sorted Two-Pointer Convergence + Inner Duplicate Skip.',
        whyHere: 'Mỗi vòng `i` chạy Two Pointers tuyến tính O(N) -> tổng O(N²).',
        pitfall: 'Quên kiểm tra `left < right` trong 2 vòng `while` nhảy trùng có thể gây truy cập vượt biên mảng!',
        localComplexity: 'O(N²) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'Accounting / Reconciliation Engines', whereUsed: 'Multi-Invoice Matching', detail: 'Tìm nhóm 2-3 hóa đơn/bút toán cộng lại khớp đúng số tiền thanh toán.' },
    ],
    followUps: [
      { question: 'Làm sao tổng quát lên bài 4Sum hoặc k-Sum?', direction: 'Đệ quy giảm từ `k-Sum` xuống `(k-1)-Sum` cho đến trường hợp cơ sở `2-Sum` bằng Two Pointers -> độ phức tạp O(N^(k-1)).' },
    ],
    testCases: [
      { id: '3s-t1', name: 'Test chuẩn có trùng', inputLabel: '[-1,0,1,2,-1,-4]', expectedLabel: '[[-1,-1,2],[-1,0,1]]', verifyScript: `const a = threeSum([-1,0,1,2,-1,-4]); return { pass: JSON.stringify(a)==='[[-1,-1,2],[-1,0,1]]', actual: JSON.stringify(a), expected: '[[-1,-1,2],[-1,0,1]]' };` },
      { id: '3s-t2', name: 'Toàn số 0', inputLabel: '[0,0,0,0]', expectedLabel: '[[0,0,0]]', verifyScript: `const a = threeSum([0,0,0,0]); return { pass: JSON.stringify(a)==='[[0,0,0]]', actual: JSON.stringify(a), expected: '[[0,0,0]]' };` },
      { id: '3s-t3', name: 'Trùng nhiều ở cả 2 đầu', inputLabel: '[-2,0,0,2,2]', expectedLabel: '[[-2,0,2]]', hidden: true, verifyScript: `const a = threeSum([-2,0,0,2,2]); return { pass: JSON.stringify(a)==='[[-2,0,2]]', actual: JSON.stringify(a), expected: '[[-2,0,2]]' };` },
    ],
  },
  {
    id: 'minimum-window-substring',
    number: 14,
    track: 'dsa',
    topic: 'Sliding Window',
    title: 'Minimum Window Substring',
    subtitle: 'Chuỗi con ngắn nhất chứa đủ mọi ký tự của `t` bằng Sliding Window + `have/need`',
    difficulty: 'Hard',
    companies: ['Meta', 'Google', 'Airbnb', 'Uber'],
    primaryPattern: 'Sliding Window (Shrinkable) + `have / need` Satisfied Counter',
    techniques: ['Frequency Demand Map', 'O(1) Validity Counter (have === need)', 'Expand-Then-Shrink Loop'],
    timeComplexity: 'O(|S| + |T|)',
    spaceComplexity: 'O(|S| + |T|)',
    estimatedMinutes: 35,
    interviewFrequency: 'Rất cao',
    description:
      'Cho hai chuỗi `s` và `t`. Tìm **chuỗi con liên tiếp ngắn nhất** trong `s` sao cho nó chứa đầy đủ **mọi ký tự của `t` (tính cả số lần lặp lại)**. Nếu không tồn tại, trả về `""`.',
    realContext:
      'Bài Hard kinh điển nhất của họ Sliding Window! Kỹ thuật duy trì biến đếm `formed / required` để kiểm tra tính hợp lệ của cửa sổ trong **O(1)** thay vì duyệt lại cả Hash Map là mẫu vàng trong mọi bài toán chuỗi/log.',
    constraints: ['1 <= s.length, t.length <= 10^5', 'Yêu cầu O(|S| + |T|)'],
    examples: [
      { input: 's = "ADOBECODEBANC", t = "ABC"', output: '"BANC"', explanation: 'Cửa sổ ngắn nhất chứa đủ A, B, C là "BANC".' },
    ],
    signals: [
      { trigger: '"chuỗi con liên tiếp NGẮN NHẤT chứa đủ tập ký tự mục tiêu"', meaning: 'Mở rộng `right` cho đến khi cửa sổ **thỏa mãn**, rồi ép `left` thu hẹp tối đa chừng nào vẫn còn thỏa mãn!', leadsTo: 'Sliding Window + biến đếm `have === need` để check hợp lệ trong O(1)' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Sliding Window nhưng mỗi bước so sánh 2 Map', approach: 'Mỗi lần dịch `right/left`, duyệt 52 ký tự kiểm tra `window[c] >= need[c]`.', timeComplexity: 'O(52 · |S|)', spaceComplexity: 'O(52)', bottleneckOrWin: 'Chấp nhận được nhưng chậm và không mở rộng tốt nếu bảng chữ cái lớn (Unicode).' },
      { stage: 'Bước 2 — Biến đếm `formed === required` (Optimal)', approach: 'Đếm số loại ký tự ĐÃ ĐẠT CHỈ TIÊU. Chỉ tăng/giảm biến này đúng thời điểm tần suất chạm ngưỡng!', timeComplexity: 'O(|S| + |T|)', spaceComplexity: 'O(|S| + |T|)', bottleneckOrWin: 'Kiểm tra hợp lệ đúng O(1) bất kể bảng chữ cái lớn cỡ nào!', isOptimal: true },
    ],
    starterCode: `function minWindow(s, t) {\n  // Dùng needMap + windowMap + 2 biến đếm formed / required\n  \n}`,
    referenceSolution: `function minWindow(s, t) {
  if (!s || !t || s.length < t.length) return '';

  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);

  const window = new Map();
  let formed = 0;
  const required = need.size;
  let left = 0;
  let bestLen = Infinity;
  let bestStart = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    window.set(ch, (window.get(ch) ?? 0) + 1);

    if (need.has(ch) && window.get(ch) === need.get(ch)) {
      formed++;
    }

    while (formed === required) {
      if (right - left + 1 < bestLen) {
        bestLen = right - left + 1;
        bestStart = left;
      }
      const leftCh = s[left];
      window.set(leftCh, window.get(leftCh) - 1);
      if (need.has(leftCh) && window.get(leftCh) < need.get(leftCh)) {
        formed--;
      }
      left++;
    }
  }

  return bestLen === Infinity ? '' : s.slice(bestStart, bestStart + bestLen);
}`,
    xrayAnnotations: [
      {
        id: 'mw-1',
        startLine: 4,
        endLine: 12,
        title: 'Thiết lập Bản đồ Nhu cầu `need` & Biến `required`',
        badge: 'Demand Setup',
        color: 'cyan',
        mustUnderstand: '`required = need.size` là **số loại ký tự phân biệt** cần thỏa mãn (chứ KHÔNG phải `t.length`!). Ví dụ `t = "AABC"` có `required = 3` (đủ 2 chữ A, 1 chữ B, 1 chữ C).',
        dryRunTrace: 'Với `t = "ABC"`: `need = { A:1, B:1, C:1 }`, `required = 3`.',
        whatIsUsed: '`need` Map, `window` Map, `formed`, `bestLen`, `bestStart` (chỉ lưu 2 số nguyên thay vì gọi `.slice()` trong vòng lặp!).',
        methodApplied: 'Deferred Slicing + O(1) Validity Tracking.',
        whyHere: 'Không cắt chuỗi `.slice()` bên trong vòng `while` giúp tránh biến độ phức tạp thành O(N²)!',
        pitfall: 'Nhầm `required = t.length` sẽ vỡ ngay khi `t` có ký tự lặp như `"AA"`.',
        localComplexity: 'O(|T|)',
      },
      {
        id: 'mw-2',
        startLine: 14,
        endLine: 20,
        title: 'Mở rộng `right` & Điểm chạm Ngưỡng (`===`)',
        badge: 'Threshold Trigger',
        color: 'emerald',
        mustUnderstand: 'Chú ý dấu **`===`** (KHÔNG phải `>=`) trong `window.get(ch) === need.get(ch)`: ta chỉ tăng `formed++` **đúng 1 lần duy nhất** vào khoảnh khắc ký tự `ch` vừa chạm đủ chỉ tiêu!',
        dryRunTrace: 'Nếu cần 1 chữ A mà cửa sổ nhận thêm chữ A thứ 2: `window.get("A")` thành 2 (`!== 1`) nên không tăng nhầm `formed`.',
        whatIsUsed: 'Cập nhật `window` và kiểm tra ngưỡng chạm chính xác `===`.',
        methodApplied: 'Edge-Triggered State Counter.',
        whyHere: 'Giữ `formed` luôn nằm gọn trong `[0..required]`.',
        pitfall: 'Dùng `>=` thay vì `===` sẽ làm `formed` vượt quá `required` ngay khi có ký tự dư thừa!',
        localComplexity: 'O(1) mỗi bước',
      },
      {
        id: 'mw-3',
        startLine: 22,
        endLine: 33,
        title: 'Thu hẹp `left` Tối đa Khi Cửa sổ Đã Hợp lệ (`formed === required`)',
        badge: 'Greedy Shrink Loop',
        color: 'amber',
        mustUnderstand: 'Ngay khi `formed === required`, cửa sổ đang chứa đủ tất cả ký tự cần thiết. Ta ghi nhận độ dài ngắn nhất rồi **cắt bỏ từng ký tự thừa bên trái** (`left++`) cho đến khoảnh khắc một ký tự thiết yếu bị tụt xuống `< need.get(leftCh)` (`formed--`)!',
        dryRunTrace: '`"ADOBEC"` hợp lệ (len=6) -> cắt `A` mất hợp lệ (`formed=2`) -> mở rộng tiếp tới `"CODEBANC"` -> cắt dần tới `"BANC"` (len=4)!',
        whatIsUsed: 'Vòng `while (formed === required)` cập nhật `(bestStart, bestLen)` rồi trừ `window` tại `left`.',
        methodApplied: 'Shrink-to-Minimum Invariant.',
        whyHere: 'Mỗi ký tự vào bởi `right` 1 lần, ra bởi `left` tối đa 1 lần -> tổng O(|S|).',
        pitfall: 'Đặt điều kiện giảm `formed--` là `<=` thay vì `<` sẽ giảm sớm dù cửa sổ vẫn còn đủ bản sao của `leftCh`!',
        localComplexity: 'Amortized O(|S|)',
      },
    ],
    realWorldMappings: [
      { system: 'Log Search & Observability (Datadog/Splunk)', whereUsed: 'Minimal Co-occurrence Span', detail: 'Tìm đoạn thời gian ngắn nhất chứa đồng thời đủ một tập sự kiện lỗi liên quan.' },
    ],
    followUps: [
      { question: 'Nếu `s` rất dài nhưng đa số ký tự không nằm trong `t`, tối ưu thêm thế nào?', direction: 'Lọc trước danh sách `filteredS = [[index, ch]]` chỉ giữ các ký tự nằm trong `need` rồi chạy Sliding Window trên danh sách đã lọc!' },
    ],
    testCases: [
      { id: 'mw-t1', name: 'Test kinh điển', inputLabel: 's="ADOBECODEBANC", t="ABC"', expectedLabel: '"BANC"', verifyScript: `const a = minWindow("ADOBECODEBANC", "ABC"); return { pass: a==="BANC", actual: JSON.stringify(a), expected: '"BANC"' };` },
      { id: 'mw-t2', name: 'Chuỗi t có ký tự lặp', inputLabel: 's="AAABBC", t="AABC"', expectedLabel: '"AABBC"', verifyScript: `const a = minWindow("AAABBC", "AABC"); return { pass: a==="AABBC", actual: JSON.stringify(a), expected: '"AABBC"' };` },
      { id: 'mw-t3', name: 'Không tìm thấy', inputLabel: 's="a", t="aa"', expectedLabel: '""', hidden: true, verifyScript: `const a = minWindow("a", "aa"); return { pass: a==="", actual: JSON.stringify(a), expected: '""' };` },
    ],
  },
  {
    id: 'search-rotated-sorted-array',
    number: 15,
    track: 'dsa',
    topic: 'Binary Search',
    title: 'Search in Rotated Sorted Array',
    subtitle: 'Tìm kiếm nhị phân O(log N) trên mảng tăng dần bị xoay trục',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'Microsoft', 'LinkedIn'],
    primaryPattern: 'Modified Binary Search (Sorted-Half Elimination)',
    techniques: ['Binary Search O(log N)', 'Identify Monotonic Half', 'Safe Midpoint Calculation'],
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên phân biệt `nums` ban đầu được sắp xếp tăng dần rồi bị **xoay tại một trục ẩn** (ví dụ `[4,5,6,7,0,1,2]`). Hãy tìm index của `target` trong **O(log N)**, trả về `-1` nếu không có.',
    realContext:
      'Kỹ thuật Binary Search trên mảng xoay/vòng xuất hiện trong tìm kiếm trên **Ring Buffer (Circular Log)** đã ghi đè một phần mà không cần sắp xếp lại.',
    constraints: ['1 <= nums.length <= 5000', 'Mọi phần tử phân biệt', 'Bắt buộc O(log N)'],
    examples: [
      { input: 'nums = [4,5,6,7,0,1,2], target = 0', output: '4', explanation: 'Nửa trái [4..7] tăng dần, target 0 không nằm trong [4..7] -> loại bỏ nửa trái!' },
    ],
    signals: [
      { trigger: '"mảng gần như đã sắp xếp (bị xoay)" + "bắt buộc O(log N)"', meaning: 'Bất biến cực đẹp: khi cắt đôi 1 mảng xoay tại `mid`, **ÍT NHẤT 1 TRONG 2 NỬA CHẮC CHẮN ĐƯỢC SẮP XẾP TĂNG DẦN HOÀN CHỈNH**!', leadsTo: 'Binary Search xác định nửa nào đang tăng dần -> kiểm tra target có nằm trong đoạn đó không' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Quét tuyến tính O(N)', approach: 'Duyệt từng phần tử.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Không đạt yêu cầu O(log N).' },
      { stage: 'Bước 2 — One-Pass Sorted-Half Binary Search (Optimal)', approach: 'So sánh `nums[left] <= nums[mid]` để biết nửa trái hay nửa phải đang tăng chuẩn, rồi quyết định giữ hay bỏ nửa đó.', timeComplexity: 'O(log N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Loại bỏ chính xác 50% không gian tìm kiếm ở mỗi bước!', isOptimal: true },
    ],
    starterCode: `function searchRotated(nums, target) {\n  // Bất biến: Tại mỗi bước, ít nhất 1 trong 2 nửa [left..mid] hoặc [mid..right] tăng dần chuẩn\n  \n}`,
    referenceSolution: `function searchRotated(nums, target) {
  let left = 0;
  let right = nums.length - 1;

  while (left <= right) {
    const mid = left + ((right - left) >> 1);
    if (nums[mid] === target) return mid;

    if (nums[left] <= nums[mid]) {
      if (target >= nums[left] && target < nums[mid]) {
        right = mid - 1;
      } else {
        left = mid + 1;
      }
    } else {
      if (target > nums[mid] && target <= nums[right]) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
  }

  return -1;
}`,
    xrayAnnotations: [
      {
        id: 'sra-1',
        startLine: 5,
        endLine: 7,
        title: 'Tính `mid` An toàn & Kiểm tra Khớp ngay',
        badge: 'Safe Midpoint',
        color: 'cyan',
        mustUnderstand: 'Viết `left + ((right - left) >> 1)` thay vì `(left + right) / 2` là thói quen chuẩn của kỹ sư hệ thống (tránh Integer Overflow ở Java/C++/Go khi mảng lớn).',
        dryRunTrace: '`left=0, right=6` -> `mid=3`, `nums[3]=7 !== 0`.',
        whatIsUsed: 'Vòng lặp đóng `while (left <= right)` và phép dịch bit `>> 1`.',
        methodApplied: 'Closed-Interval Binary Search.',
        whyHere: 'Đảm bảo cả trường hợp mảng chỉ có 1 phần tử (`left === right`) vẫn được kiểm tra.',
        pitfall: 'Viết `while (left < right)` sẽ bỏ sót phần tử cuối cùng khi không xử lý sau vòng lặp.',
        localComplexity: 'O(log N) vòng lặp',
      },
      {
        id: 'sra-2',
        startLine: 9,
        endLine: 14,
        title: 'Nhánh Nửa Trái Tăng Dần (`nums[left] <= nums[mid]`)',
        badge: 'Left Sorted Half',
        color: 'emerald',
        mustUnderstand: 'Vì sao dùng **`<=`** chứ không phải `<`? Khi chỉ còn 2 phần tử `[3, 1]` và `target = 1`: `left=0, right=1` -> `mid=0` (`left === mid`)! Nhờ dấu `<=`, ta nhận biết nửa trái `[3]` đã sắp xếp, thấy `1` không nằm trong `[3, 3)` nên đi đúng sang phải (`left = 1`)!',
        dryRunTrace: 'Với `[3, 1], target=1`: `nums[0] <= nums[0]` (true) -> `1` không thuộc `[3, 3)` -> `left = 1` -> tìm ra `nums[1]=1`!',
        whatIsUsed: 'Kiểm tra khoảng `target >= nums[left] && target < nums[mid]`.',
        methodApplied: 'Sorted-Half Range Inclusion Test.',
        whyHere: 'Trên nửa ĐÃ SẮP XẾP ta biết chắc chắn 100% `target` có thuộc khoảng `[left..mid)` hay không.',
        pitfall: 'Bẫy #1 của bài này: viết `nums[left] < nums[mid]` (thiếu dấu `=`) -> FAIL NGAY trên mảng 2 phần tử `[3, 1], target = 1`!',
        localComplexity: 'O(1) mỗi bước',
      },
      {
        id: 'sra-3',
        startLine: 15,
        endLine: 21,
        title: 'Nhánh Đối xứng: Nửa Phải Tăng Dần',
        badge: 'Right Sorted Half',
        color: 'amber',
        mustUnderstand: 'Nếu nửa trái chứa điểm gãy (xoay), thì nửa phải `[mid..right]` CHẮC CHẮN tăng dần chuẩn. Ta kiểm tra `target` có nằm trong `(nums[mid], nums[right]]` không để quyết định đi phải hay quay về trái.',
        dryRunTrace: '`[4,5,6,7,0,1,2]` tại `left=4, right=6, mid=5`: `[0..2]` tăng dần, `target=0` thuộc nửa trái -> `right=4`.',
        whatIsUsed: '`target > nums[mid] && target <= nums[right]`.',
        methodApplied: 'Symmetric Half Elimination.',
        whyHere: 'Khép kín 100% mọi trường hợp xoay trục.',
        pitfall: 'Quên dấu `=` ở `target <= nums[right]` sẽ bỏ lỡ target nằm đúng ở biên phải!',
        localComplexity: 'O(1)',
      },
    ],
    realWorldMappings: [
      { system: 'Ring Buffers / Embedded Log Files', whereUsed: 'Binary Search on Wrap-around Timestamps', detail: 'Tìm nhanh mốc thời gian trên bộ đệm vòng ghi log mà không phải copy hay sắp xếp lại.' },
    ],
    followUps: [
      { question: 'Nếu mảng cho phép phần tử TRÙNG LẶP (Search in Rotated Sorted Array II, ví dụ `[1,0,1,1,1]`)?', direction: 'Khi `nums[left] === nums[mid] === nums[right]`, không thể biết nửa nào tăng dần -> thu hẹp `left++; right--;`, worst-case tụt về O(N).' },
    ],
    testCases: [
      { id: 'sra-t1', name: 'Tìm thấy sau điểm xoay', inputLabel: '[4,5,6,7,0,1,2], target=0', expectedLabel: '4', verifyScript: `const a = searchRotated([4,5,6,7,0,1,2], 0); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'sra-t2', name: 'Bẫy 2 phần tử [3,1] (test dấu <=)', inputLabel: '[3,1], target=1', expectedLabel: '1', verifyScript: `const a = searchRotated([3,1], 1); return { pass: a===1, actual: String(a), expected: '1' };` },
      { id: 'sra-t3', name: 'Không tồn tại', inputLabel: '[4,5,6,7,0,1,2], target=3', expectedLabel: '-1', hidden: true, verifyScript: `const a = searchRotated([4,5,6,7,0,1,2], 3); return { pass: a===-1, actual: String(a), expected: '-1' };` },
    ],
  },
  {
    id: 'koko-eating-bananas',
    number: 16,
    track: 'dsa',
    topic: 'Binary Search',
    title: 'Koko Eating Bananas (Search on Answer)',
    subtitle: 'Tìm kiếm nhị phân trên Không gian Đáp án (Binary Search on Answer Space)',
    difficulty: 'Medium',
    companies: ['Google', 'Amazon', 'Meta', 'DoorDash'],
    primaryPattern: 'Binary Search on Answer Space + Monotonic Feasibility Check',
    techniques: ['Answer-Space Bounds [1..max]', 'Ceiling Division Trick', 'First-True Binary Search'],
    timeComplexity: 'O(N log M)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Có `n` nải chuối `piles[i]` và tổng cộng `h` giờ. Mỗi giờ Koko chọn 1 nải và ăn tối đa `k` quả (nếu nải ít hơn `k`, cô ăn hết nải đó rồi nghỉ hết giờ). Tìm **tốc độ `k` nhỏ nhất** để ăn hết toàn bộ chuối trong vòng `<= h` giờ.',
    realContext:
      'Pattern **Binary Search on Answer** là vũ khí hạng nặng cho các bài tối ưu hóa hạ tầng: "tìm băng thông/số máy chủ/dung lượng tàu tối thiểu để hoàn thành khối lượng công việc trong deadline T"!',
    constraints: ['1 <= piles.length <= 10^4', 'piles.length <= h <= 10^9', '1 <= piles[i] <= 10^9'],
    examples: [
      { input: 'piles = [3, 6, 7, 11], h = 8', output: '4', explanation: 'Với k=4: mất 1+2+2+3 = 8 giờ <= 8. Với k=3 mất 10 giờ > 8.' },
    ],
    signals: [
      { trigger: '"tìm giá trị X NHỎ NHẤT sao cho thỏa điều kiện khả thi trong thời gian H"', meaning: 'Nếu tốc độ `k` ăn kịp, thì mọi tốc độ `> k` CHẮC CHẮN cũng ăn kịp (`[F, F, F, T, T, T]`) -> Tính đơn điệu nhị phân trên đáp án!', leadsTo: 'Binary Search trên khoảng `[1, max(piles)]` tìm điểm `True` đầu tiên' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Thử từng k = 1, 2, 3...', approach: 'Tăng dần k cho đến khi tổng số giờ <= h.', timeComplexity: 'O(N · max(piles))', spaceComplexity: 'O(1)', bottleneckOrWin: 'Chết ngay vì `max(piles)` lên tới 1 tỷ (`10^9`).' },
      { stage: 'Bước 2 — Binary Search trên `[1..max(piles)]` (Optimal)', approach: 'Đoán tốc độ `mid`, kiểm tra trong O(N) xem kịp `<= h` không -> thu hẹp về bên trái để tìm `k` nhỏ nhất.', timeComplexity: 'O(N log M)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Với M = 1 tỷ chỉ cần đúng 30 lần kiểm tra!', isOptimal: true },
    ],
    starterCode: `function minEatingSpeed(piles, h) {\n  // Binary Search trên không gian tốc độ k thuộc [1 .. max(piles)]\n  \n}`,
    referenceSolution: `function minEatingSpeed(piles, h) {
  let left = 1;
  let right = Math.max(...piles);

  const canFinish = (speed) => {
    let hours = 0;
    for (const p of piles) {
      hours += Math.ceil(p / speed);
    }
    return hours <= h;
  };

  while (left < right) {
    const mid = left + Math.floor((right - left) / 2);
    if (canFinish(mid)) {
      right = mid;
    } else {
      left = mid + 1;
    }
  }

  return left;
}`,
    xrayAnnotations: [
      {
        id: 'keb-1',
        startLine: 2,
        endLine: 3,
        title: 'Xác định Biên Tìm kiếm của Đáp án (`[1 .. max(piles)]`)',
        badge: 'Answer Bounds',
        color: 'cyan',
        mustUnderstand: 'Chìa khóa của Binary Search on Answer là chặn được đáp án trong khoảng `[minPossible, maxPossible]`. Tốc độ tối thiểu là `1`, tối đa không cần lớn hơn `max(piles)` vì mỗi giờ chỉ ăn tối đa 1 nải.',
        dryRunTrace: '`piles=[3,6,7,11]` -> đáp án chắc chắn nằm trong `[1, 11]`.',
        whatIsUsed: '`left = 1`, `right = Math.max(...piles)`.',
        methodApplied: 'Feasible Range Bounding.',
        whyHere: 'Thu hẹp không gian tìm kiếm về đúng phạm vi có ý nghĩa.',
        pitfall: 'Đặt `left = 0` sẽ gây phép chia cho 0 (`p / 0 = Infinity`)!',
        localComplexity: 'O(N) tìm max',
      },
      {
        id: 'keb-2',
        startLine: 5,
        endLine: 11,
        title: 'Hàm Đơn điệu `canFinish(speed)` (Monotonic Predicate)',
        badge: 'Feasibility Oracle',
        color: 'emerald',
        mustUnderstand: 'Hãy tách riêng hàm kiểm tra `canFinish(x)` trả về `boolean`! Khi `speed` tăng từ `1 -> max`, kết quả `canFinish` luôn có dạng `False, False, ..., True, True, True`. Ta đang đi tìm **chữ True đầu tiên**!',
        dryRunTrace: 'Với `piles=[3,6,7,11], h=8`: `canFinish(3)=false (10h)`, `canFinish(4)=true (8h)`.',
        whatIsUsed: '`Math.ceil(p / speed)` cộng dồn số giờ cho từng nải.',
        methodApplied: 'Separation of Search vs Predicate.',
        whyHere: 'Tách rõ Predicate giúp code dễ đọc, dễ chứng minh đúng đắn và áp dụng được cho 20+ bài tương tự (Capacity To Ship Packages, Split Array Largest Sum...).',
        pitfall: 'Quên làm tròn LÊN (`Math.ceil`) -> nếu nải có 7 quả và tốc độ 4 thì cần 2 giờ, không phải 1.75 giờ!',
        localComplexity: 'O(N) mỗi lần kiểm tra',
      },
      {
        id: 'keb-3',
        startLine: 13,
        endLine: 22,
        title: 'Template Lower-Bound (`while (left < right)` & `right = mid`)',
        badge: 'First-True Template',
        color: 'amber',
        mustUnderstand: 'Khi `canFinish(mid)` là `true`, `mid` CÓ THỂ chính là đáp án nhỏ nhất -> ta đặt **`right = mid`** (KHÔNG được `mid - 1` kẻo bỏ mất đáp án!). Ngược lại nếu `false`, `mid` chắc chắn loại -> `left = mid + 1`. Khi `left === right`, vòng lặp dừng đúng tại đáp án nhỏ nhất!',
        dryRunTrace: '`[1..11]` -> mid=6 (T) -> `[1..6]` -> mid=3 (F) -> `[4..6]` -> mid=5 (T) -> `[4..5]` -> mid=4 (T) -> `[4..4]` -> trả `4`!',
        whatIsUsed: '`while (left < right)` + `right = mid` vs `left = mid + 1`.',
        methodApplied: 'Lower-Bound Binary Search Convergence.',
        whyHere: 'Tránh vòng lặp vô hạn (vì `mid` luôn làm tròn xuống, nên `mid < right` luôn đảm bảo khoảng thu hẹp).',
        pitfall: 'Dùng `right = mid - 1` khi `canFinish(mid)` đúng sẽ bỏ lỡ nghiệm tối ưu!',
        localComplexity: 'O(N log M)',
      },
    ],
    realWorldMappings: [
      { system: 'Cloud Autoscaler & Batch Job Planners', whereUsed: 'Minimum Worker Provisioning', detail: 'Tính số lượng worker tối thiểu để xử lý hết backlog trước SLA deadline.' },
    ],
    followUps: [
      { question: 'Mẫu template này giải được những bài Big Tech nào khác?', direction: 'Capacity To Ship Packages Within D Days, Split Array Largest Sum, Minimize Max Distance to Gas Station — chỉ thay đúng thân hàm `canFinish(mid)`!' },
    ],
    testCases: [
      { id: 'keb-t1', name: 'Test chuẩn', inputLabel: '[3,6,7,11], h=8', expectedLabel: '4', verifyScript: `const a = minEatingSpeed([3,6,7,11], 8); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'keb-t2', name: 'h bằng đúng số nải', inputLabel: '[30,11,23,4,20], h=5', expectedLabel: '30', verifyScript: `const a = minEatingSpeed([30,11,23,4,20], 5); return { pass: a===30, actual: String(a), expected: '30' };` },
      { id: 'keb-t3', name: 'h = 6', inputLabel: '[30,11,23,4,20], h=6', expectedLabel: '23', hidden: true, verifyScript: `const a = minEatingSpeed([30,11,23,4,20], 6); return { pass: a===23, actual: String(a), expected: '23' };` },
    ],
  },
  {
    id: 'find-min-rotated',
    number: 17,
    track: 'dsa',
    topic: 'Binary Search',
    title: 'Find Minimum in Rotated Sorted Array',
    subtitle: 'Tìm phần tử nhỏ nhất (điểm gãy xoay) trong O(log N)',
    difficulty: 'Medium',
    companies: ['Meta', 'Microsoft', 'Amazon', 'Uber'],
    primaryPattern: 'Binary Search Boundary Convergence (Compare With Right)',
    techniques: ['Compare `nums[mid]` vs `nums[right]`', 'Invariant Maintenance', 'O(log N)'],
    timeComplexity: 'O(log N)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 15,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng các số phân biệt `nums` đã sắp xếp tăng dần rồi xoay từ `1..n` lần (ví dụ `[3,4,5,1,2]`). Tìm giá trị **nhỏ nhất** trong mảng với độ phức tạp `O(log N)`.',
    realContext:
      'Tìm điểm khởi đầu (pivot / wrap-around index) trong dữ liệu vòng tròn (circular logs, rotated partitions).',
    constraints: ['1 <= nums.length <= 5000', 'Mọi phần tử phân biệt', 'O(log N)'],
    examples: [
      { input: 'nums = [3, 4, 5, 1, 2]', output: '1', explanation: 'Mảng gốc [1,2,3,4,5] bị xoay 3 lần.' },
    ],
    signals: [
      { trigger: 'Tìm điểm gãy (min) trong mảng xoay O(log N)', meaning: 'So sánh `nums[mid]` với **`nums[right]`** giúp biết ngay `mid` đang nằm ở sườn cao bên trái hay sườn thấp bên phải (kể cả khi mảng KHÔNG bị xoay!).', leadsTo: 'Binary Search so sánh `nums[mid] > nums[right]`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — So sánh với `nums[left]` (hay dính edge-case)', approach: 'Khi mảng không bị xoay (`[1,2,3,4,5]`), so sánh với `left` rất dễ đi nhầm sang phải.', timeComplexity: 'O(log N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Cần thêm nhánh check mảng đã sort.' },
      { stage: 'Bước 2 — Luôn so sánh `nums[mid]` với `nums[right]` (Optimal)', approach: 'Nếu `nums[mid] > nums[right]`, min chắc chắn nằm bên phải `mid` (`left = mid + 1`); ngược lại min nằm ở `[left..mid]` (`right = mid`).', timeComplexity: 'O(log N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Đúng với MỌI trường hợp, kể cả mảng chưa hề xoay!', isOptimal: true },
    ],
    starterCode: `function findMin(nums) {\n  // So sánh nums[mid] với nums[right] để hội tụ đúng điểm nhỏ nhất\n  \n}`,
    referenceSolution: `function findMin(nums) {
  let left = 0;
  let right = nums.length - 1;

  while (left < right) {
    const mid = left + ((right - left) >> 1);
    if (nums[mid] > nums[right]) {
      left = mid + 1;
    } else {
      right = mid;
    }
  }

  return nums[left];
}`,
    xrayAnnotations: [
      {
        id: 'fmr-1',
        startLine: 5,
        endLine: 12,
        title: 'Tại sao So với `nums[right]` Lại Sạch hơn `nums[left]`?',
        badge: 'Right-Anchor Invariant',
        color: 'cyan',
        mustUnderstand: 'Hãy kiểm chứng trên 2 trường hợp:\n- Mảng bị xoay `[4,5,6,1,2]`: `nums[mid]=6 > nums[right]=2` -> ta biết chắc chắn điểm rơi (min) nằm nghiêm ngặt bên phải `mid` (`left = mid + 1`).\n- Mảng KHÔNG xoay `[1,2,3,4,5]`: `nums[mid]=3 <= nums[right]=5` -> kéo `right = mid` về phía trái -> hội tụ chuẩn về `1`!',
        dryRunTrace: '`[3,4,5,1,2]`: mid=2 (`5 > 2`) -> `left=3`; `[1,2]`: mid=3 (`1 <= 2`) -> `right=3` -> trả `nums[3]=1`!',
        whatIsUsed: '`if (nums[mid] > nums[right]) left = mid + 1; else right = mid;`.',
        methodApplied: 'Pivot Convergence Binary Search.',
        whyHere: 'Không cần bất kỳ trường hợp ngoại lệ nào cho mảng chưa xoay hay mảng 1 phần tử.',
        pitfall: 'Đặt `right = mid - 1` ở nhánh `else` sẽ bỏ sót nếu chính `nums[mid]` là giá trị nhỏ nhất!',
        localComplexity: 'O(log N) time, O(1) space',
      },
    ],
    realWorldMappings: [
      { system: 'Circular Telemetry Buffers', whereUsed: 'Oldest Record Locator', detail: 'Xác định bản ghi cũ nhất (timestamp nhỏ nhất) trong buffer vòng.' },
    ],
    followUps: [
      { question: 'Nếu mảng có phần tử trùng lặp?', direction: 'Thêm nhánh `else if (nums[mid] === nums[right]) right--;` để bỏ biên trùng an toàn.' },
    ],
    testCases: [
      { id: 'fmr-t1', name: 'Mảng xoay chuẩn', inputLabel: '[3,4,5,1,2]', expectedLabel: '1', verifyScript: `const a = findMin([3,4,5,1,2]); return { pass: a===1, actual: String(a), expected: '1' };` },
      { id: 'fmr-t2', name: 'Mảng chưa xoay', inputLabel: '[11,13,15,17]', expectedLabel: '11', verifyScript: `const a = findMin([11,13,15,17]); return { pass: a===11, actual: String(a), expected: '11' };` },
      { id: 'fmr-t3', name: 'Min nằm đúng ở cuối mảng', inputLabel: '[2,3,4,5,1]', expectedLabel: '1', hidden: true, verifyScript: `const a = findMin([2,3,4,5,1]); return { pass: a===1, actual: String(a), expected: '1' };` },
    ],
  },
  {
    id: 'valid-parentheses',
    number: 18,
    track: 'dsa',
    topic: 'Stack & Queue',
    title: 'Valid Parentheses (Compiler Parser Core)',
    subtitle: 'Kiểm tra ngoặc lồng nhau hợp lệ bằng LIFO Stack + Closing-Map',
    difficulty: 'Easy',
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    primaryPattern: 'LIFO Stack + Lookup Dictionary',
    techniques: ['Stack LIFO Property', 'Closing-to-Opening Map', 'Odd-Length Fast Fail'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 12,
    interviewFrequency: 'Rất cao',
    description:
      'Cho chuỗi `s` chỉ gồm các ký tự `(`, `)`, `{`, `}`, `[`, `]`. Kiểm tra xem chuỗi ngoặc có hợp lệ không (ngoặc mở nào mở sau cùng phải được đóng trước tiên bởi đúng loại ngoặc tương ứng).',
    realContext:
      'Cơ chế **LIFO Stack** là lõi của mọi **Compiler / Parser** (JSON, HTML/JSX, JavaScript AST) khi phân tích cấu trúc khối lồng nhau (nested scopes).',
    constraints: ['1 <= s.length <= 10^4'],
    examples: [
      { input: 's = "({[]})"', output: 'true', explanation: 'Mở (, {, [ rồi đóng đúng ngược thứ tự ], }, ).' },
      { input: 's = "([)]"', output: 'false', explanation: 'Ngoặc [ mở sau ( nhưng lại đóng ) trước -> vi phạm LIFO.' },
    ],
    signals: [
      { trigger: '"cấu trúc lồng nhau (nested)" — mở sau cùng phải đóng đầu tiên', meaning: 'Last-In, First-Out (LIFO).', leadsTo: 'Stack + Bảng ánh xạ ngoặc đóng -> ngoặc mở' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Đếm số lượng 3 loại ngoặc (SAI!)', approach: 'Đếm số lượng `(` và `)` bằng nhau.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Sai ngay với `"([)]"` vì không kiểm tra được thứ tự lồng nhau!' },
      { stage: 'Bước 2 — LIFO Stack + Closing Map (Optimal)', approach: 'Gặp ngoặc mở thì push; gặp ngoặc đóng thì pop và kiểm tra khớp với `PAIRS[ch]`. Cuối cùng stack phải rỗng.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Sạch, tuyến tính O(N), dễ mở rộng thêm mọi loại thẻ đóng/mở.', isOptimal: true },
    ],
    starterCode: `function isValidParentheses(s) {\n  // Dùng Stack LIFO + bảng ánh xạ ngoặc đóng -> ngoặc mở\n  \n}`,
    referenceSolution: `function isValidParentheses(s) {
  if (s.length % 2 === 1) return false;

  const pairs = { ')': '(', ']': '[', '}': '{' };
  const stack = [];

  for (const ch of s) {
    if (ch in pairs) {
      if (stack.length === 0 || stack.pop() !== pairs[ch]) {
        return false;
      }
    } else {
      stack.push(ch);
    }
  }

  return stack.length === 0;
}`,
    xrayAnnotations: [
      {
        id: 'vp-1',
        startLine: 2,
        endLine: 5,
        title: 'Fail-Fast Độ dài Lẻ & Bảng Ánh xạ Ngược (`đóng -> mở`)',
        badge: 'Fail-Fast + Map',
        color: 'cyan',
        mustUnderstand: 'Lưu bảng ánh xạ theo chiều **`ngoặc đóng -> ngoặc mở`** giúp ta viết đúng 1 nhánh `if (ch in pairs)` siêu gọn thay vì 6 câu `if/else if` dài dòng!',
        dryRunTrace: 'Chuỗi `"((("` có độ dài 3 (lẻ) -> trả `false` ngay trong O(1)!',
        whatIsUsed: '`s.length % 2 === 1`, object `pairs`, và `stack = []`.',
        methodApplied: 'Table-Driven Design (Clean Code).',
        whyHere: 'Giảm branching code và dễ thêm cặp ngoặc mới (`< >`) mà không sửa logic vòng lặp.',
        pitfall: 'Nếu bảng `pairs` chứa key không kiểm soát từ user input, nhớ dùng `Map` để tránh prototype keys.',
        localComplexity: 'O(1)',
      },
      {
        id: 'vp-2',
        startLine: 7,
        endLine: 17,
        title: 'Kiểm tra Stack Rỗng ở Giữa VÀ ở Cuối',
        badge: 'LIFO Matching',
        color: 'emerald',
        mustUnderstand: 'Phải chặn đủ 2 trường hợp biên: (1) gặp ngoặc đóng khi `stack.length === 0` (ví dụ `")("`), và (2) duyệt xong hết chuỗi nhưng vẫn còn ngoặc mở thừa chưa đóng (ví dụ `"(("`) nên cuối hàm BẮT BUỘC trả `stack.length === 0`!',
        dryRunTrace: '`"({[]})"`: push `(`, `{`, `[` -> gặp `]` pop `[` khớp -> gặp `}` pop `{` khớp -> gặp `)` pop `(` khớp -> `stack.length === 0` -> `true`.',
        whatIsUsed: '`stack.pop() !== pairs[ch]` và `return stack.length === 0`.',
        methodApplied: 'Balanced Scope Verification.',
        whyHere: 'Đảm bảo cả cấu trúc bên trong lẫn sự khép kín toàn cục.',
        pitfall: 'Trả thẳng `return true` ở dòng cuối mà quên check `stack.length === 0` sẽ trả sai cho `"(("`!',
        localComplexity: 'O(N) time & space',
      },
    ],
    realWorldMappings: [
      { system: 'Babel / TypeScript / HTML Parsers', whereUsed: 'Recursive Descent & Scope Stack', detail: 'Kiểm tra đóng mở ngoặc, thẻ XML/JSX và tạo cây cú pháp AST.' },
    ],
    followUps: [
      { question: 'Nếu chỉ có ĐÚNG 1 loại ngoặc `(` và `)`, làm sao giảm Space xuống O(1)?', direction: 'Thay Stack bằng 1 biến đếm `balance`: gặp `(` cộng 1, gặp `)` trừ 1; nếu `balance < 0` ở bất kỳ lúc nào -> `false`; cuối cùng `balance === 0`.' },
    ],
    testCases: [
      { id: 'vp-t1', name: 'Ngoặc lồng hợp lệ', inputLabel: '"({[]})"', expectedLabel: 'true', verifyScript: `const a = isValidParentheses("({[]})"); return { pass: a===true, actual: String(a), expected: 'true' };` },
      { id: 'vp-t2', name: 'Ngoặc đan chéo sai', inputLabel: '"([)]"', expectedLabel: 'false', verifyScript: `const a = isValidParentheses("([)]"); return { pass: a===false, actual: String(a), expected: 'false' };` },
      { id: 'vp-t3', name: 'Còn dư ngoặc mở / đóng sớm', inputLabel: '"((" và ")("', expectedLabel: 'false & false', hidden: true, verifyScript: `const a1 = isValidParentheses("(("); const a2 = isValidParentheses(")("); return { pass: !a1 && !a2, actual: JSON.stringify([a1,a2]), expected: '[false,false]' };` },
    ],
  },
];
