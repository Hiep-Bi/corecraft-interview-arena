import type { CodingProblem } from '../types';

export const DSA_PROBLEMS: CodingProblem[] = [
  {
    id: 'longest-substring-no-repeat',
    number: 1,
    track: 'dsa',
    title: 'Longest Substring Without Repeating Characters',
    subtitle: 'Chuỗi con liên tiếp dài nhất không lặp ký tự',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    primaryPattern: 'Sliding Window (Variable Size) + Hash Map Index',
    techniques: ['Two Pointers', 'Hash Map (Last Seen Index)', 'Monotonic Left Boundary', 'O(N) Single Pass'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(min(N, Σ))',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho một chuỗi `s`, hãy tìm độ dài của chuỗi con liên tiếp (substring) dài nhất mà không chứa bất kỳ ký tự nào lặp lại.\n\nTrong buổi phỏng vấn thực tế, interviewer không chỉ kiểm tra bạn ra kết quả đúng mà sẽ hỏi sâu: làm sao tránh dịch con trỏ `left` từng bước một, và điều gì xảy ra nếu ký tự trùng nằm ngoài cửa sổ hiện tại?',
    realContext:
      'Tư duy Sliding Window xuất hiện trực tiếp trong Stream Processing (tính metric trong cửa sổ thời gian), TCP Congestion Control (sliding window flow control), và phân tích log bất thường theo khung liên tiếp.',
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's có thể chứa chữ cái ASCII, chữ số, ký hiệu và khoảng trắng',
      'Yêu cầu thời gian O(N) một vòng lặp, không dùng giải pháp O(N^2)',
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'Chuỗi con dài nhất không lặp là "abc" với độ dài 3.',
      },
      {
        input: 's = "abba"',
        output: '2',
        explanation: 'Test bẫy kinh điển! Khi gặp "a" ở index 3, vị trí cũ của "a" là 0 < left (2), nên left KHÔNG được nhảy lùi về 1.',
      },
      {
        input: 's = "pwwkew"',
        output: '3',
        explanation: 'Chuỗi con là "wke". Lưu ý "pwke" là subsequence (không liên tiếp), không phải substring.',
      },
    ],
    signals: [
      {
        trigger: '"chuỗi con liên tiếp (substring)" / "mảng con (subarray)"',
        meaning: 'Dữ liệu phải nằm kề nhau theo thứ tự gốc, không được bỏ cách phần tử.',
        leadsTo: 'Sliding Window / Two Pointers (thay vì DP phức tạp hay Subsequence)',
      },
      {
        trigger: '"dài nhất" + điều kiện "không lặp ký tự"',
        meaning: 'Tính đơn điệu (Monotonicity): nếu [L..R] hợp lệ thì mọi đoạn con bên trong cũng hợp lệ; nếu vi phạm thì phải thu hẹp từ L.',
        leadsTo: 'Variable-size Sliding Window mở rộng R, nhảy L khi đụng trùng',
      },
      {
        trigger: 'N <= 50,000, yêu cầu O(N) một lượt duyệt',
        meaning: 'Mỗi thao tác kiểm tra trùng lặp và cập nhật cửa sổ phải là O(1).',
        leadsTo: 'Hash Map lưu { ký tự -> index xuất hiện gần nhất }',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Brute Force',
        approach: 'Duyệt mọi cặp (i, j) và dùng Set kiểm tra đoạn s[i..j] có trùng không.',
        timeComplexity: 'O(N³) hoặc O(N²)',
        spaceComplexity: 'O(min(N, Σ))',
        bottleneckOrWin: 'Nút thắt: Tính lại hoàn toàn đoạn đã hợp lệ trước đó. Với N = 50,000 sẽ TLE ngay lập tức.',
      },
      {
        stage: 'Bước 2 — Sliding Window + Set',
        approach: 'Dùng Set theo dõi cửa sổ [left..right]. Khi trùng, vòng while xóa s[left] và tăng left++.',
        timeComplexity: 'O(2N) = O(N)',
        spaceComplexity: 'O(min(N, Σ))',
        bottleneckOrWin: 'Đạt O(N) nhưng mỗi ký tự có thể bị duyệt tới 2 lần (một lần vào bởi right, một lần xóa bởi left).',
      },
      {
        stage: 'Bước 3 — Sliding Window + Last-Index Map (Optimal)',
        approach: 'Lưu vị trí gần nhất vào Map. Khi gặp trùng trong cửa sổ, nhảy thẳng left = prevIdx + 1.',
        timeComplexity: 'O(N) đúng 1 lượt',
        spaceComplexity: 'O(min(N, Σ))',
        bottleneckOrWin: 'Tối ưu nhất! Loại bỏ hoàn toàn vòng while lồng bên trong bằng kỹ thuật Lazy Boundary Jump.',
        isOptimal: true,
      },
    ],
    starterCode: `/**
 * @param {string} s
 * @return {number}
 */
function lengthOfLongestSubstring(s) {
  // Hãy tự code tay theo kỹ thuật Sliding Window + Map
  // Lưu ý test bẫy: "abba"
  
}`,
    referenceSolution: `function lengthOfLongestSubstring(s) {
  const lastIndex = new Map();
  let left = 0;
  let best = 0;

  for (let right = 0; right < s.length; right++) {
    const ch = s[right];

    if (lastIndex.has(ch) && lastIndex.get(ch) >= left) {
      left = lastIndex.get(ch) + 1;
    }

    lastIndex.set(ch, right);
    best = Math.max(best, right - left + 1);
  }

  return best;
}`,
    xrayAnnotations: [
      {
        id: 'ls-1',
        startLine: 2,
        endLine: 4,
        title: 'Khởi tạo Trạng thái Cửa sổ & Hash Index',
        badge: 'Hash Map + State',
        color: 'cyan',
        whatIsUsed: '`new Map()` lưu ánh xạ `ký tự -> chỉ số xuất hiện cuối cùng`, cùng 2 biến nguyên thủy `left` (biên trái cửa sổ) và `best` (kết quả tối ưu).',
        methodApplied: 'Space-Time Tradeoff (Indexing): dùng thêm O(Σ) bộ nhớ để tra cứu vị trí trùng lặp trong O(1).',
        whyHere: 'Khác với `Set` chỉ biết "có hay không", `Map` cho biết **chính xác nằm ở đâu** để nhảy thẳng `left` qua vị trí trùng mà không cần lặp xóa từng phần tử.',
        pitfall: 'Nhiều người dùng Object `{}` rồi viết `if (map[ch])` -> dính lỗi falsy khi `index === 0`! Dùng `Map` với `.has()` an toàn tuyệt đối và tránh prototype pollution.',
        localComplexity: 'O(1) khởi tạo, O(min(N, Σ)) bộ nhớ tối đa',
      },
      {
        id: 'ls-2',
        startLine: 6,
        endLine: 7,
        title: 'Con trỏ mở rộng cửa sổ (Right Pointer)',
        badge: 'Two Pointers',
        color: 'emerald',
        whatIsUsed: 'Vòng lặp `for` với con trỏ `right` tiến tuyến tính từ `0` đến `s.length - 1`.',
        methodApplied: 'Sliding Window Expansion: tại mỗi bước, ta xét chuỗi con hợp lệ dài nhất **kết thúc tại chính `right`**.',
        whyHere: 'Phân rã bài toán thành N bài toán con theo điểm kết thúc `right` đảm bảo không bỏ sót bất kỳ substring nào.',
        pitfall: 'Không bao giờ reset `right` quay ngược lại — toàn bộ sức mạnh O(N) nằm ở tính chất đơn điệu của cả hai con trỏ.',
        localComplexity: 'N vòng lặp -> O(N)',
      },
      {
        id: 'ls-3',
        startLine: 9,
        endLine: 11,
        title: 'Bất biến Biên trái (Monotonic Left Jump)',
        badge: 'Core Invariant',
        color: 'amber',
        whatIsUsed: 'Điều kiện kép `lastIndex.has(ch) && lastIndex.get(ch) >= left` trước khi gán `left = lastIndex.get(ch) + 1`.',
        methodApplied: 'Lazy Deletion + Monotonic Boundary: bỏ qua các key cũ nằm ngoài cửa sổ `[left..right]` mà không tốn công xóa khỏi Map.',
        whyHere: 'Đảm bảo bất biến quan trọng nhất của Sliding Window: `left` **chỉ tăng, không bao giờ lùi**.',
        pitfall: 'CẠM BẪY KINH ĐIỂN: Thiếu `>= left` sẽ fail ngay test `"abba"`! Tại `right=3 (\'a\')`, `lastIndex.get(\'a\')` là `0`, nếu không kiểm tra `>= left (2)`, `left` sẽ tụt về `1` và tính nhầm `"bba"` là hợp lệ.',
        localComplexity: 'O(1) mỗi bước',
      },
      {
        id: 'ls-4',
        startLine: 13,
        endLine: 14,
        title: 'Cập nhật Chỉ mục & Greedy Max',
        badge: 'State Update',
        color: 'violet',
        whatIsUsed: '`lastIndex.set(ch, right)` và công thức độ dài cửa sổ đóng `right - left + 1`.',
        methodApplied: 'Online Greedy Tracking: cập nhật đáp án ngay tại chỗ sau khi bất biến cửa sổ đã được khôi phục.',
        whyHere: 'Phải luôn ghi đè `lastIndex.set(ch, right)` kể cả khi không trùng, để các bước sau biết vị trí mới nhất của ký tự `ch`.',
        pitfall: 'Lỗi off-by-one: quên `+ 1` trong `right - left + 1` (vì cửa sổ đóng `[left, right]` chứa cả 2 đầu mút).',
        localComplexity: 'O(1) thời gian',
      },
    ],
    realWorldMappings: [
      {
        system: 'Apache Flink / Kafka Streams',
        whereUsed: 'Sliding / Tumbling Window Aggregations',
        detail: 'Xử lý dòng sự kiện real-time trong một khung thời gian hoặc số lượng bản ghi mà không cần lưu toàn bộ lịch sử.',
      },
      {
        system: 'TCP Flow Control (RFC 9293)',
        whereUsed: 'Receive/Send Sliding Window',
        detail: 'Con trỏ biên trái tăng khi gói tin được ACK, con trỏ biên phải mở rộng để đẩy packet mới vào đường truyền.',
      },
    ],
    followUps: [
      {
        question: 'Nếu chuỗi s chỉ chứa ký tự ASCII mở rộng (256 ký tự), bạn tối ưu thêm được gì?',
        direction: 'Thay `Map` bằng `Int32Array(256).fill(-1)` — loại bỏ hoàn toàn hash overhead và GC allocation, nhanh hơn ~4-5x trên CPU cache.',
      },
      {
        question: 'Nếu cho phép tối đa K ký tự lặp lại hoặc K ký tự khác nhau (Longest Substring with At Most K Distinct Characters)?',
        direction: 'Đổi từ Map lưu index sang Map lưu tần suất (frequency count) kết hợp vòng `while (freq.size > k)` để thu hẹp `left`.',
      },
    ],
    testCases: [
      {
        id: 'tc-1',
        name: 'Chuỗi lặp chuẩn',
        inputLabel: 's = "abcabcbb"',
        expectedLabel: '3',
        verifyScript: `
          const actual = lengthOfLongestSubstring("abcabcbb");
          return { pass: actual === 3, actual: JSON.stringify(actual), expected: "3" };
        `,
      },
      {
        id: 'tc-2',
        name: 'Test bẫy nhảy lùi left ("abba")',
        inputLabel: 's = "abba"',
        expectedLabel: '2',
        verifyScript: `
          const actual = lengthOfLongestSubstring("abba");
          return { pass: actual === 2, actual: JSON.stringify(actual), expected: "2" };
        `,
      },
      {
        id: 'tc-3',
        name: 'Substring vs Subsequence',
        inputLabel: 's = "pwwkew"',
        expectedLabel: '3',
        verifyScript: `
          const actual = lengthOfLongestSubstring("pwwkew");
          return { pass: actual === 3, actual: JSON.stringify(actual), expected: "3" };
        `,
      },
      {
        id: 'tc-4',
        name: 'Chuỗi rỗng & 1 ký tự',
        inputLabel: '"" và " "',
        expectedLabel: '0 và 1',
        hidden: true,
        verifyScript: `
          const a1 = lengthOfLongestSubstring("");
          const a2 = lengthOfLongestSubstring(" ");
          return { pass: a1 === 0 && a2 === 1, actual: JSON.stringify([a1, a2]), expected: "[0,1]" };
        `,
      },
      {
        id: 'tc-5',
        name: 'Ký tự giống nhau toàn bộ & chuỗi dài',
        inputLabel: '"bbbbb" và "dvdf"',
        expectedLabel: '1 và 3',
        hidden: true,
        verifyScript: `
          const a1 = lengthOfLongestSubstring("bbbbb");
          const a2 = lengthOfLongestSubstring("dvdf");
          return { pass: a1 === 1 && a2 === 3, actual: JSON.stringify([a1, a2]), expected: "[1,3]" };
        `,
      },
    ],
  },
  {
    id: 'daily-temperatures',
    number: 2,
    track: 'dsa',
    title: 'Daily Temperatures',
    subtitle: 'Tìm khoảng cách tới ngày ấm hơn kế tiếp',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Bloomberg', 'TikTok'],
    primaryPattern: 'Monotonic Decreasing Stack (Ngăn xếp đơn điệu giảm)',
    techniques: ['Monotonic Stack', 'Store Index (Not Value)', 'Amortized O(N) Analysis', 'Deferred Resolution'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `temperatures` biểu diễn nhiệt độ hằng ngày. Trả về mảng `answer` sao cho `answer[i]` là số ngày bạn phải chờ sau ngày thứ `i` để gặp ngày có nhiệt độ **cao hơn hẳn**. Nếu không có ngày nào ấm hơn trong tương lai, đặt `answer[i] = 0`.',
    realContext:
      'Mẫu bài "Next Greater Element" là nền tảng cho phân tích chuỗi thời gian tài chính (stock span), tính diện tích hình chữ nhật lớn nhất trong biểu đồ (Largest Rectangle in Histogram), và layout engine tính z-index / visibility.',
    constraints: [
      '1 <= temperatures.length <= 10^5',
      '30 <= temperatures[i] <= 100',
      'Không được dùng 2 vòng lặp O(N^2)',
    ],
    examples: [
      {
        input: 'temperatures = [73, 74, 75, 71, 69, 72, 76, 73]',
        output: '[1, 1, 4, 2, 1, 1, 0, 0]',
        explanation: 'Ngày 2 (75°C) phải đợi 4 ngày tới ngày 6 (76°C). Các ngày 71, 69 đều được giải quyết khi gặp 72°C.',
      },
      {
        input: 'temperatures = [30, 40, 50, 60]',
        output: '[1, 1, 1, 0]',
        explanation: 'Nhiệt độ tăng liên tục nên mỗi ngày chỉ chờ 1 ngày.',
      },
    ],
    signals: [
      {
        trigger: '"phần tử lớn hơn/nhỏ hơn đầu tiên bên phải (Next Greater Element)"',
        meaning: 'Một phần tử có thể "chờ" chưa có đáp án ngay, cho đến khi một phần tử lớn hơn xuất hiện và giải quyết hàng loạt phần tử đang chờ.',
        leadsTo: 'Monotonic Decreasing Stack (ngăn xếp đơn điệu giảm)',
      },
      {
        trigger: 'Cần trả về "số ngày phải chờ" (khoảng cách vị trí i - prevIdx)',
        meaning: 'Giá trị nhiệt độ thôi chưa đủ, cần biết vị trí gốc để tính hiệu index.',
        leadsTo: 'Lưu INDEX vào Stack thay vì lưu giá trị nhiệt độ',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Brute Force',
        approach: 'Với mỗi ngày i, quét j = i+1..n-1 đến khi temperatures[j] > temperatures[i].',
        timeComplexity: 'O(N²)',
        spaceComplexity: 'O(1)',
        bottleneckOrWin: 'Nút thắt: Với mảng giảm dần [100, 99, 98, ...], thuật toán quét lại hàng tỷ phép so sánh.',
      },
      {
        stage: 'Bước 2 — Monotonic Decreasing Stack (Optimal)',
        approach: 'Duy trì stack chứa các index có nhiệt độ giảm dần (đang chờ ngày ấm hơn). Khi gặp ngày ấm hơn top, pop và ghi khoảng cách.',
        timeComplexity: 'O(N) Amortized',
        spaceComplexity: 'O(N)',
        bottleneckOrWin: 'Mỗi index được PUSH đúng 1 lần và POP tối đa 1 lần -> tổng cộng tối đa 2N thao tác dù có vòng while bên trong!',
        isOptimal: true,
      },
    ],
    starterCode: `/**
 * @param {number[]} temperatures
 * @return {number[]}
 */
function dailyTemperatures(temperatures) {
  // Dùng Monotonic Decreasing Stack lưu index
  
}`,
    referenceSolution: `function dailyTemperatures(temperatures) {
  const n = temperatures.length;
  const answer = new Array(n).fill(0);
  const stack = [];

  for (let i = 0; i < n; i++) {
    const currTemp = temperatures[i];

    while (
      stack.length > 0 &&
      currTemp > temperatures[stack[stack.length - 1]]
    ) {
      const prevDay = stack.pop();
      answer[prevDay] = i - prevDay;
    }

    stack.push(i);
  }

  return answer;
}`,
    xrayAnnotations: [
      {
        id: 'dt-1',
        startLine: 2,
        endLine: 4,
        title: 'Pre-allocate Output & Stack chứa Index',
        badge: 'Zero Default + Stack',
        color: 'cyan',
        whatIsUsed: '`new Array(n).fill(0)` và mảng `stack = []` dùng làm LIFO Stack chứa **chỉ số ngày (index)**.',
        methodApplied: 'Default-Value Initialization: gán sẵn `0` giúp các phần tử còn sót lại trong stack cuối vòng lặp tự động có đáp án đúng mà không cần vòng dọn dẹp.',
        whyHere: 'Lưu `index` thay vì `[temp, index]` giúp giảm phân bổ object (GC pressure) vì tra lại `temperatures[idx]` chỉ tốn O(1).',
        pitfall: 'Người mới hay push giá trị nhiệt độ vào stack rồi quên mất làm sao tính khoảng cách ngày `i - prevDay`.',
        localComplexity: 'O(N) bộ nhớ',
      },
      {
        id: 'dt-2',
        startLine: 9,
        endLine: 15,
        title: 'Vòng While Phá vỡ Tính Đơn điệu (Deferred Resolution)',
        badge: 'Monotonic Invariant',
        color: 'amber',
        whatIsUsed: 'Vòng `while` kiểm tra `currTemp > temperatures[top]` (so sánh lớn hơn **nghiêm ngặt** `>`).',
        methodApplied: 'Monotonic Stack Pop + Amortized Analysis: ngày hiện tại giải quyết ngay mọi ngày lạnh hơn đứng ngay trước nó đang chờ trong stack.',
        whyHere: 'Nhờ bất biến stack luôn **giảm dần từ đáy lên đỉnh**, phần tử ở đỉnh luôn là phần tử lạnh nhất chưa có đáp án. Nếu `currTemp` còn không ấm hơn đỉnh thì chắc chắn không ấm hơn phần tử nào sâu hơn trong stack.',
        pitfall: 'Nhầm `>` thành `>=` sẽ trả sai kết quả khi 2 ngày có nhiệt độ bằng nhau (đề yêu cầu **ấm hơn hẳn**). Ngoài ra nhiều ứng viên bị phỏng vấn hỏi "có while trong for thì là O(N²) à?" — phải chứng minh được Amortized O(N): mỗi phần tử push 1 lần, pop tối đa 1 lần!',
        localComplexity: 'Amortized O(1) mỗi bước, tổng O(N)',
      },
      {
        id: 'dt-3',
        startLine: 17,
        endLine: 17,
        title: 'Đưa ngày hiện tại vào Hàng đợi Chờ',
        badge: 'LIFO Push',
        color: 'emerald',
        whatIsUsed: '`stack.push(i)` sau khi đã pop hết các ngày lạnh hơn.',
        methodApplied: 'Invariant Preservation: bảo toàn thứ tự đơn điệu giảm của stack trước khi sang ngày `i + 1`.',
        whyHere: 'Ngày `i` bản thân nó cũng cần chờ một ngày ấm hơn trong tương lai.',
        pitfall: 'Đặt `stack.push(i)` trước vòng `while` sẽ khiến `i` tự so sánh với chính nó hoặc phá thứ tự.',
        localComplexity: 'O(1)',
      },
    ],
    realWorldMappings: [
      {
        system: 'Financial Trading Engines',
        whereUsed: 'Online Stock Span & Resistance Breakout',
        detail: 'Tính số phiên liên tiếp trước đó có giá thấp hơn giá hiện tại trong thời gian thực O(1) amortized.',
      },
      {
        system: 'Browser Rendering & UI Geometry',
        whereUsed: 'Largest Rectangle / Skyline Visibility',
        detail: 'Xác định ranh giới phần tử gần nhất cao hơn/thấp hơn để tính vùng nhìn thấy mà không quét O(N²).',
      },
    ],
    followUps: [
      {
        question: 'Làm sao giải bài này với Space Complexity O(1) (không tính mảng answer)?',
        direction: 'Duyệt ngược từ phải sang trái (`n-1 -> 0`) và tận dụng chính `answer[j]` để nhảy cóc (`j += answer[j]`) bỏ qua các đoạn nhỏ hơn — kỹ thuật Jump Pointer!',
      },
    ],
    testCases: [
      {
        id: 'dt-tc-1',
        name: 'Test chuẩn hỗn hợp tăng giảm',
        inputLabel: '[73,74,75,71,69,72,76,73]',
        expectedLabel: '[1,1,4,2,1,1,0,0]',
        verifyScript: `
          const actual = dailyTemperatures([73,74,75,71,69,72,76,73]);
          const expected = [1,1,4,2,1,1,0,0];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'dt-tc-2',
        name: 'Tăng dần đều',
        inputLabel: '[30,40,50,60]',
        expectedLabel: '[1,1,1,0]',
        verifyScript: `
          const actual = dailyTemperatures([30,40,50,60]);
          const expected = [1,1,1,0];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'dt-tc-3',
        name: 'Bẫy nhiệt độ bằng nhau',
        inputLabel: '[70,70,70,75]',
        expectedLabel: '[3,2,1,0]',
        hidden: true,
        verifyScript: `
          const actual = dailyTemperatures([70,70,70,75]);
          const expected = [3,2,1,0];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'dt-tc-4',
        name: 'Giảm dần toàn bộ (Worst-case Stack)',
        inputLabel: '[90,85,80,75]',
        expectedLabel: '[0,0,0,0]',
        hidden: true,
        verifyScript: `
          const actual = dailyTemperatures([90,85,80,75]);
          const expected = [0,0,0,0];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
    ],
  },
  {
    id: 'trapping-rain-water',
    number: 3,
    track: 'dsa',
    title: 'Trapping Rain Water',
    subtitle: 'Tính tổng lượng nước mưa đọng lại giữa các cột',
    difficulty: 'Hard',
    companies: ['Google', 'Goldman Sachs', 'Meta', 'Amazon'],
    primaryPattern: 'Converging Two Pointers (Tối ưu Space từ O(N) xuống O(1))',
    techniques: ['Two Pointers (Left/Right)', 'Prefix/Suffix Max Bottleneck', 'Invariant Proof', 'O(1) Extra Space'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên không âm `height` biểu diễn độ cao của các cột (mỗi cột rộng 1 đơn vị). Sau khi trời mưa, hãy tính tổng lượng nước có thể đọng lại giữa các cột.\n\nĐây là bài phỏng vấn kinh điển để phân loại Senior: rất nhiều ứng viên chỉ làm được O(N) bộ nhớ bằng 2 mảng prefix/suffix, nhưng Big Tech muốn xem bạn chứng minh được vì sao Two Pointers đạt O(1) bộ nhớ mà vẫn chính xác tuyệt đối.',
    realContext:
      'Kỹ thuật giảm chiều không gian từ mảng Prefix/Suffix O(N) xuống hai con trỏ chạy ngược chiều O(1) là bài học cốt lõi về tối ưu hóa bộ nhớ trong xử lý dữ liệu lớn (in-place streaming analytics).',
    constraints: [
      'n == height.length',
      '0 <= n <= 2 * 10^4',
      '0 <= height[i] <= 10^5',
      'Mục tiêu phỏng vấn: Time O(N), Extra Space O(1)',
    ],
    examples: [
      {
        input: 'height = [0,1,0,2,1,0,1,3,2,1,2,1]',
        output: '6',
        explanation: 'Lượng nước tại từng vị trí: min(maxLeft, maxRight) - height[i], tổng cộng 6 đơn vị.',
      },
      {
        input: 'height = [4,2,0,3,2,5]',
        output: '9',
        explanation: 'Cột 4 bên trái và cột 5 bên phải giữ nước cho toàn bộ thung lũng ở giữa.',
      },
    ],
    signals: [
      {
        trigger: 'Giá trị tại i phụ thuộc vào `min(max bên trái i, max bên phải i)`',
        meaning: 'Mực nước tại cột i bị giới hạn bởi bức tường THẤP HƠN giữa 2 phía.',
        leadsTo: 'Bước đầu: Prefix Max + Suffix Max O(N) -> Bước tối ưu: Two Pointers O(1)',
      },
      {
        trigger: 'Chỉ cần biết phía nào nhỏ hơn để chốt công thức (bottleneck side)',
        meaning: 'Nếu `leftMax <= rightMax`, ta không cần biết `rightMax` thực sự bên phải còn cao thêm bao nhiêu nữa — mực nước tại `left` chắc chắn bị chặn bởi `leftMax`!',
        leadsTo: 'Converging Two Pointers di chuyển phía có tường thấp hơn',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Brute Force theo từng cột',
        approach: 'Tại mỗi cột i, quét trái tìm maxLeft và quét phải tìm maxRight, cộng min(maxLeft, maxRight) - height[i].',
        timeComplexity: 'O(N²)',
        spaceComplexity: 'O(1)',
        bottleneckOrWin: 'Hiểu đúng bản chất vật lý nhưng tính đi tính lại maxLeft/maxRight quá nhiều lần.',
      },
      {
        stage: 'Bước 2 — Precompute Prefix & Suffix Max Arrays',
        approach: 'Lưu trước 2 mảng leftMax[i] và rightMax[i] trong 2 lượt duyệt.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(N)',
        bottleneckOrWin: 'Dễ code và đạt O(N) thời gian, nhưng tốn thêm 2 mảng O(N) bộ nhớ.',
      },
      {
        stage: 'Bước 3 — Converging Two Pointers (Optimal)',
        approach: 'Đặt left=0, right=n-1, duy trì leftMax & rightMax động. Luôn xử lý phía có tường thấp hơn.',
        timeComplexity: 'O(N)',
        spaceComplexity: 'O(1)',
        bottleneckOrWin: 'Đỉnh cao tối ưu! Chứng minh được bất biến "bức tường thấp hơn quyết định mực nước" là điểm cộng cực lớn với interviewer.',
        isOptimal: true,
      },
    ],
    starterCode: `/**
 * @param {number[]} height
 * @return {number}
 */
function trap(height) {
  // Hãy giải với Time O(N) và Space O(1) bằng Two Pointers
  
}`,
    referenceSolution: `function trap(height) {
  if (height.length < 3) return 0;

  let left = 0;
  let right = height.length - 1;
  let leftMax = height[left];
  let rightMax = height[right];
  let water = 0;

  while (left < right) {
    if (leftMax <= rightMax) {
      left++;
      leftMax = Math.max(leftMax, height[left]);
      water += leftMax - height[left];
    } else {
      right--;
      rightMax = Math.max(rightMax, height[right]);
      water += rightMax - height[right];
    }
  }

  return water;
}`,
    xrayAnnotations: [
      {
        id: 'trw-1',
        startLine: 2,
        endLine: 2,
        title: 'Guard Clause cho Trường hợp Biên',
        badge: 'Edge Guard',
        color: 'rose',
        whatIsUsed: 'Kiểm tra sớm `height.length < 3` trả về `0`.',
        methodApplied: 'Defensive Early Return: cần ít nhất 3 cột mới tạo thành hõm chứa nước.',
        whyHere: 'Tránh lỗi truy cập `height[right]` ra `undefined` khi mảng rỗng (`right = -1`) và thể hiện tư duy phòng thủ edge-case.',
        pitfall: 'Không check mảng rỗng `[]` sẽ làm `leftMax = undefined`, kéo theo toàn bộ phép toán thành `NaN`.',
        localComplexity: 'O(1)',
      },
      {
        id: 'trw-2',
        startLine: 4,
        endLine: 8,
        title: 'Khởi tạo Hai Con trỏ Hội tụ & 2 Bức tường Max',
        badge: 'O(1) State Compression',
        color: 'cyan',
        whatIsUsed: '4 biến vô hướng `left`, `right`, `leftMax`, `rightMax` thay cho 2 mảng O(N).',
        methodApplied: 'State Compression: nén toàn bộ mảng prefixMax và suffixMax thành đúng 2 biến biên chạy vào tâm.',
        whyHere: 'Giảm Space Complexity từ O(N) xuống O(1) mà không mất thông tin quyết định mực nước.',
        pitfall: 'Khởi tạo `leftMax = 0` vẫn đúng vì height không âm, nhưng khởi tạo bằng `height[left]` trực quan hơn và giữ đúng định nghĩa max trên `[0..left]`.',
        localComplexity: 'O(1) bộ nhớ',
      },
      {
        id: 'trw-3',
        startLine: 11,
        endLine: 14,
        title: 'Nhánh Bottleneck Bên trái (`leftMax <= rightMax`)',
        badge: 'Bottleneck Proof',
        color: 'amber',
        whatIsUsed: 'So sánh `leftMax <= rightMax`, tiến `left++`, cập nhật `leftMax` trước rồi cộng `leftMax - height[left]`.',
        methodApplied: 'Invariant Proof (Greedy Choice): Vì `rightMax` hiện tại đã >= `leftMax`, nên giá trị max thực sự bên phải `left` chỉ có thể >= `rightMax` >= `leftMax`. Do đó `min(trueLeftMax, trueRightMax)` CHẮC CHẮN bằng `leftMax`!',
        whyHere: 'Đây là trái tim của thuật toán. Cập nhật `leftMax = Math.max(leftMax, height[left])` TRƯỚC khi trừ đảm bảo lượng nước cộng vào luôn >= 0 (không cần `Math.max(0, ...)`).',
        pitfall: 'Cộng nước TRƯỚC khi tăng `left` hoặc trừ trước khi cập nhật `leftMax` sẽ sinh ra số âm làm sai tổng nước.',
        localComplexity: 'O(1) mỗi bước',
      },
      {
        id: 'trw-4',
        startLine: 15,
        endLine: 19,
        title: 'Nhánh Đối xứng Bên phải (`rightMax < leftMax`)',
        badge: 'Symmetric Branch',
        color: 'emerald',
        whatIsUsed: 'Lùi `right--`, cập nhật `rightMax` và cộng `rightMax - height[right]`.',
        methodApplied: 'Symmetry Invariant: tương tự nhánh trái, mực nước tại `right` lúc này bị khóa chặt bởi `rightMax`.',
        whyHere: 'Mỗi vòng lặp chắc chắn thu hẹp khoảng cách `right - left` đi 1 nên kết thúc sau đúng `n - 1` bước.',
        pitfall: 'Viết nhầm `left++` thay vì `right--` trong nhánh `else` gây vòng lặp vô hạn hoặc đọc ngoài mảng.',
        localComplexity: 'O(1) mỗi bước -> tổng O(N)',
      },
    ],
    realWorldMappings: [
      {
        system: 'Elevation & Terrain GIS Engines',
        whereUsed: '1D/2D Depression Filling (Flood-Fill)',
        detail: 'Phiên bản 2D (Trapping Rain Water II) nâng cấp kỹ thuật này thành Min-Heap + BFS từ biên vào trong để tính vùng ngập lụt bản đồ địa hình.',
      },
    ],
    followUps: [
      {
        question: 'Nếu bài toán là ma trận 2D (Trapping Rain Water II), Two Pointers có còn dùng được không?',
        direction: 'Không, vì mỗi ô có 4 hướng thoát nước thay vì 2. Phải thay 2 con trỏ biên bằng **Min-Heap (Priority Queue)** chứa toàn bộ đường viền ngoài và lan vào trong bằng BFS từ ô viền thấp nhất!',
      },
    ],
    testCases: [
      {
        id: 'trw-tc-1',
        name: 'Biểu đồ kinh điển',
        inputLabel: '[0,1,0,2,1,0,1,3,2,1,2,1]',
        expectedLabel: '6',
        verifyScript: `
          const actual = trap([0,1,0,2,1,0,1,3,2,1,2,1]);
          return { pass: actual === 6, actual: String(actual), expected: "6" };
        `,
      },
      {
        id: 'trw-tc-2',
        name: 'Thung lũng sâu hai đầu cao',
        inputLabel: '[4,2,0,3,2,5]',
        expectedLabel: '9',
        verifyScript: `
          const actual = trap([4,2,0,3,2,5]);
          return { pass: actual === 9, actual: String(actual), expected: "9" };
        `,
      },
      {
        id: 'trw-tc-3',
        name: 'Mảng rỗng & dưới 3 cột',
        inputLabel: '[] và [5, 2]',
        expectedLabel: '0 và 0',
        hidden: true,
        verifyScript: `
          const a1 = trap([]);
          const a2 = trap([5, 2]);
          return { pass: a1 === 0 && a2 === 0, actual: JSON.stringify([a1, a2]), expected: "[0,0]" };
        `,
      },
      {
        id: 'trw-tc-4',
        name: 'Đỉnh núi (không đọng nước)',
        inputLabel: '[1,2,3,4,3,2,1]',
        expectedLabel: '0',
        hidden: true,
        verifyScript: `
          const actual = trap([1,2,3,4,3,2,1]);
          return { pass: actual === 0, actual: String(actual), expected: "0" };
        `,
      },
    ],
  },
  {
    id: 'course-schedule-topo',
    number: 4,
    track: 'dsa',
    title: 'Course Schedule (Dependency Graph)',
    subtitle: 'Kiểm tra chu trình phụ thuộc bằng Topological Sort',
    difficulty: 'Medium',
    companies: ['Amazon', 'Microsoft', 'Google', 'Uber'],
    primaryPattern: 'Graph + Topological Sort (Kahn’s BFS Algorithm)',
    techniques: ['Adjacency List', 'In-Degree Array', 'BFS Queue', 'Cycle Detection in DAG'],
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Có `numCourses` khóa học đánh số từ `0` đến `numCourses - 1`. Bạn được cho mảng `prerequisites`, trong đó `prerequisites[i] = [course, prereq]` nghĩa là bạn phải học `prereq` trước khi học `course`.\n\nTrả về `true` nếu bạn có thể hoàn thành tất cả khóa học (không tồn tại vòng lặp phụ thuộc / deadlock), ngược lại trả về `false`.',
    realContext:
      'Đây chính xác là lõi của mọi hệ thống quản lý phụ thuộc thực tế: Build Systems (Bazel, Webpack, Vite), Package Managers (npm/pnpm), Workflow Orchestrators (Airflow DAG), và phát hiện Deadlock trong Database.',
    constraints: [
      '1 <= numCourses <= 2000',
      '0 <= prerequisites.length <= 5000',
      'Mỗi cặp [course, prereq] là duy nhất',
    ],
    examples: [
      {
        input: 'numCourses = 2, prerequisites = [[1, 0]]',
        output: 'true',
        explanation: 'Học môn 0 trước rồi học môn 1 -> hợp lệ (DAG).',
      },
      {
        input: 'numCourses = 2, prerequisites = [[1, 0], [0, 1]]',
        output: 'false',
        explanation: 'Môn 0 cần môn 1, môn 1 lại cần môn 0 -> chu trình (Cycle / Deadlock).',
      },
    ],
    signals: [
      {
        trigger: '"A phải hoàn thành trước B" / "thứ tự phụ thuộc (prerequisites)"',
        meaning: 'Mối quan hệ có hướng giữa các thực thể -> Đồ thị có hướng (Directed Graph).',
        leadsTo: 'Biểu diễn bằng Adjacency List `prereq -> [courses]`',
      },
      {
        trigger: '"có thể hoàn thành tất cả không?" / "tìm thứ tự thực thi hợp lệ"',
        meaning: 'Đồ thị có phải DAG (Directed Acyclic Graph) không? Có tồn tại chu trình không?',
        leadsTo: 'Topological Sort (Kahn’s BFS với In-degree hoặc 3-color DFS)',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — DFS kiểm tra chu trình (3 trạng thái)',
        approach: 'Đánh dấu 0 = chưa thăm, 1 = đang trên call-stack, 2 = đã xong. Nếu gặp node trạng thái 1 -> có cycle.',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
        bottleneckOrWin: 'Rất tốt nhưng dễ bị Stack Overflow nếu đồ thị sâu hàng trăm nghìn node và khó mở rộng sang lấy thứ tự thực thi song song theo từng tầng.',
      },
      {
        stage: 'Bước 2 — Kahn’s Algorithm (BFS + In-Degree) (Optimal)',
        approach: 'Đếm số điều kiện tiên quyết (inDegree) của mỗi môn. Đẩy các môn inDegree === 0 vào Queue, xử lý dần và giảm inDegree của môn phụ thuộc.',
        timeComplexity: 'O(V + E)',
        spaceComplexity: 'O(V + E)',
        bottleneckOrWin: 'Không đệ quy, trực quan như lịch build task ngoài đời thật, và tự động cho ra thứ tự Topological Order (Course Schedule II)!',
        isOptimal: true,
      },
    ],
    starterCode: `/**
 * @param {number} numCourses
 * @param {number[][]} prerequisites
 * @return {boolean}
 */
function canFinish(numCourses, prerequisites) {
  // Dùng Kahn's Algorithm: Adjacency List + In-Degree + Queue
  
}`,
    referenceSolution: `function canFinish(numCourses, prerequisites) {
  const graph = Array.from({ length: numCourses }, () => []);
  const inDegree = new Int32Array(numCourses);

  for (const [course, prereq] of prerequisites) {
    graph[prereq].push(course);
    inDegree[course]++;
  }

  const queue = [];
  for (let i = 0; i < numCourses; i++) {
    if (inDegree[i] === 0) queue.push(i);
  }

  let head = 0;
  let completed = 0;

  while (head < queue.length) {
    const curr = queue[head++];
    completed++;

    for (const nextCourse of graph[curr]) {
      inDegree[nextCourse]--;
      if (inDegree[nextCourse] === 0) {
        queue.push(nextCourse);
      }
    }
  }

  return completed === numCourses;
}`,
    xrayAnnotations: [
      {
        id: 'cs-1',
        startLine: 2,
        endLine: 8,
        title: 'Xây dựng Đồ thị Có hướng & Bảng In-Degree',
        badge: 'Adjacency List + In-Degree',
        color: 'cyan',
        whatIsUsed: '`graph` (Adjacency List) hướng `prereq -> course`, và `Int32Array` đếm `inDegree[course]` (số môn cần học trước).',
        methodApplied: 'Graph Modeling: chuyển danh sách cạnh (Edge List) thành Adjacency List để duyệt láng giềng chỉ tốn O(out-degree).',
        whyHere: 'Chiều mũi tên `prereq -> course` cực kỳ quan trọng: khi hoàn thành `prereq`, ta cần biết ngay những môn `course` nào được "mở khóa".',
        pitfall: 'Đảo ngược chiều cạnh (`graph[course].push(prereq)`) là lỗi phổ biến nhất khi code tay bài đồ thị! Hãy đọc kỹ `[a, b]` nghĩa là `b -> a`.',
        localComplexity: 'O(V + E) thời gian & bộ nhớ',
      },
      {
        id: 'cs-2',
        startLine: 10,
        endLine: 13,
        title: 'Khởi tạo Nguồn độc lập (Zero In-Degree Seeds)',
        badge: 'BFS Seeding',
        color: 'emerald',
        whatIsUsed: 'Đưa toàn bộ các môn có `inDegree[i] === 0` vào `queue`.',
        methodApplied: 'Kahn’s Algorithm Entry Point: các node không có phụ thuộc là điểm xuất phát hợp lệ duy nhất để bắt đầu gỡ đồ thị.',
        whyHere: 'Nếu ngay từ đầu không có node nào `inDegree === 0`, đồ thị chắc chắn toàn chu trình -> vòng BFS không chạy và trả về `false`.',
        pitfall: 'Quên các môn rời rạc (không xuất hiện trong `prerequisites`): duyệt `0..numCourses-1` đảm bảo mọi môn độc lập đều được tính vào `completed`.',
        localComplexity: 'O(V)',
      },
      {
        id: 'cs-3',
        startLine: 15,
        endLine: 20,
        title: 'O(1) Queue Dequeue bằng Con trỏ `head`',
        badge: 'Avoid Array.shift()',
        color: 'amber',
        whatIsUsed: 'Con trỏ `head` tăng dần `queue[head++]` thay vì gọi `queue.shift()`.',
        methodApplied: 'Algorithmic Micro-architecture: trong JS, `Array.shift()` phải dịch toàn bộ phần tử còn lại -> O(N), có thể biến BFS thành O(V²).',
        whyHere: 'Dùng `head++` đảm bảo dequeue thật sự là O(1) — một chi tiết nhỏ nhưng interviewer Big Tech cực kỳ để ý ở ứng viên JS/TS!',
        pitfall: 'Dùng `queue.shift()` rồi nói độ phức tạp là O(V + E) sẽ bị interviewer vặn lại ngay lập tức.',
        localComplexity: 'O(1) mỗi thao tác dequeue',
      },
      {
        id: 'cs-4',
        startLine: 22,
        endLine: 30,
        title: 'Gỡ Phụ thuộc (Edge Pruning) & Kết luận DAG',
        badge: 'Cycle Detection',
        color: 'violet',
        whatIsUsed: 'Giảm `inDegree[nextCourse]--`; khi chạm `0` mới push vào queue. Cuối cùng kiểm tra `completed === numCourses`.',
        methodApplied: 'Topological Peeling: mọi node thuộc chu trình luôn có `inDegree >= 1` nên không bao giờ được đẩy vào queue.',
        whyHere: 'Do đó `completed < numCourses` tương đương 100% với việc đồ thị có ít nhất một chu trình (deadlock).',
        pitfall: 'Push `nextCourse` vào queue trước khi `inDegree` giảm về `0` sẽ khiến một môn bị học khi chưa xong toàn bộ điều kiện tiên quyết.',
        localComplexity: 'Mỗi cạnh duyệt đúng 1 lần -> O(E)',
      },
    ],
    realWorldMappings: [
      {
        system: 'Apache Airflow / Temporal / Bazel',
        whereUsed: 'DAG Task Scheduler',
        detail: 'Mỗi tầng trong BFS Kahn’s chính là tập các tác vụ có thể chạy SONG SONG trên các worker cùng một lúc!',
      },
      {
        system: 'npm / Cargo / Go Modules',
        whereUsed: 'Circular Dependency Detection',
        detail: 'Phát hiện lỗi vòng lặp import giữa các package trước khi build.',
      },
    ],
    followUps: [
      {
        question: 'Nếu các khóa học độc lập có thể học song song trong cùng 1 học kỳ, tối thiểu cần bao nhiêu học kỳ (Parallel Courses)?',
        direction: 'Dùng chính Kahn’s BFS nhưng duyệt theo từng lớp (`const levelSize = queue.length - head`) — số lớp BFS chính là số học kỳ tối thiểu!',
      },
    ],
    testCases: [
      {
        id: 'cs-tc-1',
        name: 'Chuỗi phụ thuộc hợp lệ',
        inputLabel: 'numCourses=4, [[1,0],[2,0],[3,1],[3,2]]',
        expectedLabel: 'true',
        verifyScript: `
          const actual = canFinish(4, [[1,0],[2,0],[3,1],[3,2]]);
          return { pass: actual === true, actual: String(actual), expected: "true" };
        `,
      },
      {
        id: 'cs-tc-2',
        name: 'Chu trình trực tiếp 2 môn',
        inputLabel: 'numCourses=2, [[1,0],[0,1]]',
        expectedLabel: 'false',
        verifyScript: `
          const actual = canFinish(2, [[1,0],[0,1]]);
          return { pass: actual === false, actual: String(actual), expected: "false" };
        `,
      },
      {
        id: 'cs-tc-3',
        name: 'Chu trình ẩn trong thành phần liên thông thứ 2',
        inputLabel: 'numCourses=5, [[1,0],[2,3],[3,4],[4,2]]',
        expectedLabel: 'false',
        hidden: true,
        verifyScript: `
          const actual = canFinish(5, [[1,0],[2,3],[3,4],[4,2]]);
          return { pass: actual === false, actual: String(actual), expected: "false" };
        `,
      },
      {
        id: 'cs-tc-4',
        name: 'Không có điều kiện tiên quyết nào',
        inputLabel: 'numCourses=3, []',
        expectedLabel: 'true',
        hidden: true,
        verifyScript: `
          const actual = canFinish(3, []);
          return { pass: actual === true, actual: String(actual), expected: "true" };
        `,
      },
    ],
  },
  {
    id: 'merge-k-sorted-arrays',
    number: 5,
    track: 'dsa',
    title: 'Merge K Sorted Streams',
    subtitle: 'Trộn K luồng dữ liệu đã sắp xếp bằng Min-Heap tự viết',
    difficulty: 'Hard',
    companies: ['Google', 'Uber', 'LinkedIn', 'Databricks'],
    primaryPattern: 'K-Way Merge + Binary Min-Heap (Priority Queue)',
    techniques: ['Hand-Written Binary Heap', 'K-Way Merge Pattern', 'Heapify SiftUp / SiftDown', 'O(N log K)'],
    timeComplexity: 'O(N log K)',
    spaceComplexity: 'O(K) auxiliary',
    estimatedMinutes: 35,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng `lists` gồm `K` mảng số nguyên, mỗi mảng đã được sắp xếp tăng dần. Hãy trộn tất cả thành một mảng duy nhất tăng dần.\n\n**Thử thách thực thụ**: JavaScript không có sẵn `PriorityQueue` / `MinHeap` trong thư viện chuẩn. Hãy tự viết gọn một **Binary Min-Heap** (chỉ ~30 dòng) hoặc Divide & Conquer để đạt `O(N log K)` — tuyệt đối không flatten rồi `.sort()` vì sẽ là `O(N log N)` và không chạy được trên dữ liệu streaming!',
    realContext:
      'Đây là thuật toán cốt lõi đằng sau **External Merge Sort** (sắp xếp file 100GB trên máy RAM 4GB), **LSM-Tree Compaction** trong RocksDB/Cassandra, và trộn kết quả từ nhiều shard tìm kiếm (Distributed Scatter-Gather).',
    constraints: [
      '0 <= K <= 10^4',
      'Tổng số phần tử N <= 10^5',
      'Một số mảng con bên trong có thể rỗng []',
      'Yêu cầu O(N log K), ưu tiên Min-Heap cho streaming',
    ],
    examples: [
      {
        input: 'lists = [[1, 4, 5], [1, 3, 4], [2, 6]]',
        output: '[1, 1, 2, 3, 4, 4, 5, 6]',
        explanation: 'Min-Heap luôn giữ tối đa 3 phần tử đầu tiên của 3 mảng -> mỗi bước lấy min chỉ tốn O(log 3).',
      },
      {
        input: 'lists = [[], [1], []]',
        output: '[1]',
        explanation: 'Phải bỏ qua các mảng rỗng khi khởi tạo Heap.',
      },
    ],
    signals: [
      {
        trigger: '"K mảng/luồng đã sắp xếp" + "trộn thành 1 luồng tăng dần"',
        meaning: 'Tại mọi thời điểm, ứng viên nhỏ nhất tiếp theo CHỈ có thể nằm ở đầu của 1 trong K luồng.',
        leadsTo: 'K-Way Merge dùng Binary Min-Heap kích thước K',
      },
      {
        trigger: 'N rất lớn (có thể là stream vô hạn), K nhỏ hơn nhiều so với N',
        meaning: 'So sánh O(N log K) với O(N log N), và đặc biệt Heap chỉ cần O(K) RAM thay vì nạp toàn bộ N phần tử vào RAM!',
        leadsTo: 'Min-Heap lưu bộ ba `{ val, listIdx, elemIdx }`',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Flatten & Sort (Naive)',
        approach: 'Gộp tất cả phần tử rồi gọi `.sort((a,b) => a - b)`.',
        timeComplexity: 'O(N log N)',
        spaceComplexity: 'O(N)',
        bottleneckOrWin: 'Bỏ phí hoàn toàn dữ kiện các mảng ĐÃ SẮP XẾP và chết ngay nếu dữ liệu là Disk/Network Stream.',
      },
      {
        stage: 'Bước 2 — Quét tuyến tính tìm Min trong K đầu mảng',
        approach: 'Mỗi bước duyệt qua K mảng để tìm phần tử nhỏ nhất hiện tại.',
        timeComplexity: 'O(N * K)',
        spaceComplexity: 'O(K)',
        bottleneckOrWin: 'Quá chậm khi K lớn (ví dụ K = 1,000 shard).',
      },
      {
        stage: 'Bước 3 — Binary Min-Heap (K-Way Merge) (Optimal)',
        approach: 'Duy trì Min-Heap kích thước <= K chứa phần tử hiện tại của từng mảng. Pop min -> đẩy phần tử kế tiếp của chính mảng đó vào Heap.',
        timeComplexity: 'O(N log K)',
        spaceComplexity: 'O(K) cho Heap',
        bottleneckOrWin: 'Chuẩn bài Big Tech! Chạy được với streaming vô hạn, RAM cố định O(K), và chứng minh bạn hiểu sâu cấu trúc dữ liệu gốc.',
        isOptimal: true,
      },
    ],
    starterCode: `/**
 * @param {number[][]} lists
 * @return {number[]}
 */
function mergeKSortedArrays(lists) {
  // Hãy cài đặt K-Way Merge (Min-Heap hoặc Divide & Conquer) đạt O(N log K)
  
}`,
    referenceSolution: `class MinHeap {
  constructor() {
    this.data = [];
  }
  push(item) {
    this.data.push(item);
    this._siftUp(this.data.length - 1);
  }
  pop() {
    const top = this.data[0];
    const last = this.data.pop();
    if (this.data.length > 0) {
      this.data[0] = last;
      this._siftDown(0);
    }
    return top;
  }
  _siftUp(i) {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (this.data[p].val <= this.data[i].val) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }
  _siftDown(i) {
    const n = this.data.length;
    while (true) {
      let smallest = i;
      const l = i * 2 + 1;
      const r = i * 2 + 2;
      if (l < n && this.data[l].val < this.data[smallest].val) smallest = l;
      if (r < n && this.data[r].val < this.data[smallest].val) smallest = r;
      if (smallest === i) break;
      [this.data[i], this.data[smallest]] = [this.data[smallest], this.data[i]];
      i = smallest;
    }
  }
}

function mergeKSortedArrays(lists) {
  const heap = new MinHeap();
  for (let i = 0; i < lists.length; i++) {
    if (lists[i].length > 0) {
      heap.push({ val: lists[i][0], listIdx: i, elemIdx: 0 });
    }
  }

  const result = [];
  while (heap.data.length > 0) {
    const { val, listIdx, elemIdx } = heap.pop();
    result.push(val);

    const nextIdx = elemIdx + 1;
    if (nextIdx < lists[listIdx].length) {
      heap.push({ val: lists[listIdx][nextIdx], listIdx, elemIdx: nextIdx });
    }
  }

  return result;
}`,
    xrayAnnotations: [
      {
        id: 'mk-1',
        startLine: 1,
        endLine: 17,
        title: 'Binary Min-Heap lưu trên Mảng Phẳng (Implicit Tree)',
        badge: 'Binary Heap ADT',
        color: 'cyan',
        whatIsUsed: 'Class `MinHeap` biểu diễn cây nhị phân hoàn chỉnh trên một mảng `this.data` duy nhất (không cần con trỏ `left/right`).',
        methodApplied: 'Implicit Binary Tree Indexing: Node tại `i` có cha `(i - 1) >> 1`, con trái `2*i + 1`, con phải `2*i + 2`.',
        whyHere: 'Mảng liên tiếp thân thiện tuyệt đối với CPU Cache (cache locality) và giảm overhead tạo object Node.',
        pitfall: 'Trong `pop()`, khi mảng chỉ còn 1 phần tử, `this.data.pop()` sẽ lấy chính phần tử đó; nếu không check `if (this.data.length > 0)` trước khi gán `this.data[0] = last`, phần tử vừa pop sẽ bị ghi ngược lại vào mảng gây vòng lặp vô hạn!',
        localComplexity: 'push & pop đều O(log K)',
      },
      {
        id: 'mk-2',
        startLine: 18,
        endLine: 38,
        title: 'Cơ chế Khôi phục Bất biến Heap (SiftUp / SiftDown)',
        badge: 'Heap Invariant',
        color: 'amber',
        whatIsUsed: '`_siftUp` đẩy phần tử mới lên gốc; `_siftDown` chọn con nhỏ hơn trong 2 con `(l, r)` để hoán đổi xuống.',
        methodApplied: 'Heap Property Maintenance: nút cha luôn <= cả hai nút con, đảm bảo `data[0]` luôn là phần tử nhỏ nhất toàn cục.',
        whyHere: 'Dùng phép dịch bit `(i - 1) >> 1` thay cho `Math.floor((i - 1) / 2)` vừa gọn vừa chuẩn số nguyên.',
        pitfall: 'Trong `_siftDown`, bắt buộc so sánh cả `l` và `r` với `smallest` (không chỉ so với `i`) để luôn hoán đổi với đứa con **nhỏ nhất** trong 2 con.',
        localComplexity: 'Tối đa log₂(K) bước hoán đổi',
      },
      {
        id: 'mk-3',
        startLine: 41,
        endLine: 47,
        title: 'Nạp Frontier Ban đầu (Seed K Heads)',
        badge: 'K-Way Frontier',
        color: 'emerald',
        whatIsUsed: 'Đẩy phần tử đầu tiên `lists[i][0]` kèm metadata `{ listIdx, elemIdx }` của mỗi mảng không rỗng vào Heap.',
        methodApplied: 'Frontier Tracking: chỉ giữ đúng 1 phần tử đại diện cho mỗi luồng đang hoạt động.',
        whyHere: 'Giữ kích thước Heap tối đa là `K` thay vì `N`, giúp mỗi thao tác chỉ tốn `O(log K)` và dùng `O(K)` RAM.',
        pitfall: 'Quên kiểm tra `lists[i].length > 0` sẽ đẩy `val: undefined` vào Heap và làm hỏng toàn bộ phép so sánh `<`.',
        localComplexity: 'O(K log K)',
      },
      {
        id: 'mk-4',
        startLine: 49,
        endLine: 59,
        title: 'Vòng lặp Pop Min & Đẩy phần tử Kế tiếp của cùng Luồng',
        badge: 'Streaming Merge',
        color: 'violet',
        whatIsUsed: 'Pop phần tử nhỏ nhất -> ghi vào `result` -> nếu mảng `listIdx` còn phần tử `elemIdx + 1`, push ngay vào Heap.',
        methodApplied: 'Pull-based K-Way Merge: mô hình chuẩn của Iterator / Generator trong cơ sở dữ liệu.',
        whyHere: 'Luồng nào vừa "nhả" ra phần tử nhỏ nhất thì lập tức nạp phần tử tiếp theo của chính nó để cạnh tranh công bằng trong Heap.',
        pitfall: 'Nhầm lẫn giữa `listIdx` (chỉ số mảng) và `elemIdx` (chỉ số phần tử bên trong mảng đó).',
        localComplexity: 'N lần pop/push -> O(N log K)',
      },
    ],
    realWorldMappings: [
      {
        system: 'RocksDB / Cassandra / LevelDB',
        whereUsed: 'LSM-Tree SSTable Compaction',
        detail: 'Gộp nhiều file SSTable đã sắp xếp trên ổ đĩa thành một file mới mà không cần đọc hết vào RAM bằng chính K-Way Min-Heap Merge.',
      },
      {
        system: 'Elasticsearch / BigQuery',
        whereUsed: 'Distributed Top-K Shard Merge',
        detail: 'Coordinator node nhận K luồng kết quả đã sắp theo điểm relevance từ K shard rồi dùng Min-Heap trộn thành trang kết quả cuối cùng.',
      },
    ],
    followUps: [
      {
        question: 'So sánh Min-Heap với Divide & Conquer (trộn từng cặp như Merge Sort)?',
        direction: 'Cả hai đều có Time O(N log K). Divide & Conquer thậm chí không cần viết Heap nếu dữ liệu đã nằm sẵn trong RAM, nhưng Min-Heap vượt trội khi dữ liệu là Iterator / Disk Stream vì không cần giữ nhiều bản sao trung gian.',
      },
    ],
    testCases: [
      {
        id: 'mk-tc-1',
        name: 'Trộn 3 mảng chuẩn',
        inputLabel: '[[1,4,5],[1,3,4],[2,6]]',
        expectedLabel: '[1,1,2,3,4,4,5,6]',
        verifyScript: `
          const actual = mergeKSortedArrays([[1,4,5],[1,3,4],[2,6]]);
          const expected = [1,1,2,3,4,4,5,6];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'mk-tc-2',
        name: 'Chứa mảng rỗng và số âm',
        inputLabel: '[[],[-5,-1,3],[],[-2,0,4]]',
        expectedLabel: '[-5,-2,-1,0,3,4]',
        verifyScript: `
          const actual = mergeKSortedArrays([[ ],[-5,-1,3],[],[-2,0,4]]);
          const expected = [-5,-2,-1,0,3,4];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
      {
        id: 'mk-tc-3',
        name: 'Tất cả mảng rỗng',
        inputLabel: '[[], []]',
        expectedLabel: '[]',
        hidden: true,
        verifyScript: `
          const actual = mergeKSortedArrays([[], []]);
          return { pass: JSON.stringify(actual) === "[]", actual: JSON.stringify(actual), expected: "[]" };
        `,
      },
      {
        id: 'mk-tc-4',
        name: 'K = 5 mảng độ dài khác nhau',
        inputLabel: '[[10],[1,2,3],[5,15],[0],[4,6,8,12]]',
        expectedLabel: '[0,1,2,3,4,5,6,8,10,12,15]',
        hidden: true,
        verifyScript: `
          const actual = mergeKSortedArrays([[10],[1,2,3],[5,15],[0],[4,6,8,12]]);
          const expected = [0,1,2,3,4,5,6,8,10,12,15];
          return { pass: JSON.stringify(actual) === JSON.stringify(expected), actual: JSON.stringify(actual), expected: JSON.stringify(expected) };
        `,
      },
    ],
  },
  {
    id: 'trie-autocomplete-engine',
    number: 6,
    track: 'dsa',
    title: 'Trie Prefix Autocomplete Engine',
    subtitle: 'Xây dựng Cây tiền tố (Trie) gợi ý tìm kiếm tốc độ cao',
    difficulty: 'Medium',
    companies: ['Google', 'Airbnb', 'Microsoft', 'Shopee'],
    primaryPattern: 'Trie (Prefix Tree) + Bounded DFS Traversal',
    techniques: ['Prefix Tree Node', 'Map-based Children', 'Prefix Navigation O(P)', 'DFS Subtree Collection'],
    timeComplexity: 'O(P + K)',
    spaceComplexity: 'O(Total Chars)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Hãy cài đặt cấu trúc `AutocompleteTrie` hỗ trợ 3 thao tác:\n- `insert(word)`: Thêm từ vào từ điển.\n- `search(word)`: Kiểm tra từ chính xác có tồn tại không.\n- `suggest(prefix, limit)`: Trả về tối đa `limit` từ bắt đầu bằng `prefix`, sắp xếp theo thứ tự từ điển (alphabetical).\n\nĐây là bài nối trực tiếp giữa DSA và System Design (Google Search Suggest / IDE Autocomplete).',
    realContext:
      'Trie là cấu trúc cốt lõi cho Search Autocomplete, IP Routing Table (Longest Prefix Match trên router mạng bằng Radix Trie), và kiểm tra chính tả (Spell Checker).',
    constraints: [
      'Từ chỉ gồm chữ cái thường a-z',
      'Số lượng từ có thể lên đến hàng chục nghìn',
      'Không được duyệt toàn bộ danh sách từ bằng `.startsWith()` mỗi lần gõ phím!',
    ],
    examples: [
      {
        input: 'insert(["app","apple","application","apt","bat"]), suggest("app", 2)',
        output: '["app", "apple"]',
        explanation: 'Đi thẳng tới nhánh "a"->"p"->"p" rồi DFS theo thứ tự chữ cái, dừng ngay khi đủ limit = 2.',
      },
    ],
    signals: [
      {
        trigger: '"tìm theo tiền tố (prefix)" / "gợi ý từ khi đang gõ"',
        meaning: 'Hash Map thường chỉ tìm khớp 100% (`exact match`), không thể tìm mọi khóa có cùng tiền tố trong O(P).',
        leadsTo: 'Trie (Prefix Tree) chia sẻ chung các tiền tố trùng nhau',
      },
      {
        trigger: '"tối đa limit kết quả theo thứ tự từ điển"',
        meaning: 'Duyệt cây con theo thứ tự a -> z và cắt nhánh (early stop) ngay khi đủ `limit` kết quả.',
        leadsTo: 'Ordered DFS + Early Termination trên subtree của prefix',
      },
    ],
    thinkingProgression: [
      {
        stage: 'Bước 1 — Mảng từ + Filter `.startsWith()`',
        approach: 'Lưu tất cả từ trong mảng, mỗi lần gõ duyệt qua toàn bộ N từ.',
        timeComplexity: 'O(N * P)',
        spaceComplexity: 'O(Total Chars)',
        bottleneckOrWin: 'Với 10 triệu từ khóa tìm kiếm, mỗi phím gõ mất hàng trăm ms -> giật lag hoàn toàn.',
      },
      {
        stage: 'Bước 2 — Trie + Early-Stop DFS (Optimal)',
        approach: 'Nén các tiền tố chung vào cây Trie. Đi tới nút cuối của prefix tốn O(P), rồi DFS lấy đúng `limit` từ đầu tiên.',
        timeComplexity: 'O(P + subtree visited)',
        spaceComplexity: 'O(Total Chars) chia sẻ tiền tố',
        bottleneckOrWin: 'Độc lập với tổng số từ N trong hệ thống! Nhanh tức thì dù từ điển có hàng triệu từ.',
        isOptimal: true,
      },
    ],
    starterCode: `class AutocompleteTrie {
  constructor() {
    // Khởi tạo root node
  }

  insert(word) {
    
  }

  search(word) {
    
  }

  suggest(prefix, limit = 5) {
    // Trả về tối đa limit từ theo thứ tự alphabet
  }
}`,
    referenceSolution: `class TrieNode {
  constructor() {
    this.children = new Map();
    this.isEnd = false;
  }
}

class AutocompleteTrie {
  constructor() {
    this.root = new TrieNode();
  }

  insert(word) {
    let node = this.root;
    for (const ch of word) {
      if (!node.children.has(ch)) {
        node.children.set(ch, new TrieNode());
      }
      node = node.children.get(ch);
    }
    node.isEnd = true;
  }

  search(word) {
    const node = this._findNode(word);
    return Boolean(node && node.isEnd);
  }

  suggest(prefix, limit = 5) {
    const results = [];
    const startNode = this._findNode(prefix);
    if (!startNode || limit <= 0) return results;

    const dfs = (node, path) => {
      if (results.length >= limit) return;
      if (node.isEnd) results.push(path);

      const keys = Array.from(node.children.keys()).sort();
      for (const ch of keys) {
        dfs(node.children.get(ch), path + ch);
        if (results.length >= limit) return;
      }
    };

    dfs(startNode, prefix);
    return results;
  }

  _findNode(str) {
    let node = this.root;
    for (const ch of str) {
      if (!node.children.has(ch)) return null;
      node = node.children.get(ch);
    }
    return node;
  }
}`,
    xrayAnnotations: [
      {
        id: 'tr-1',
        startLine: 1,
        endLine: 6,
        title: 'Thiết kế TrieNode Tách biệt & Linh hoạt',
        badge: 'Data Structure Encapsulation',
        color: 'cyan',
        whatIsUsed: 'Class `TrieNode` gồm `children: Map<char, TrieNode>` và cờ `isEnd: boolean`.',
        methodApplied: 'Sparse Branching: dùng `Map` thay vì mảng cố định 26 phần tử giúp tiết kiệm RAM ở các tầng sâu và hỗ trợ sẵn Unicode/tiếng Việt.',
        whyHere: 'Cờ `isEnd` cực kỳ cần thiết để phân biệt một **tiền tố trung gian** (`"ap"`) với một **từ hoàn chỉnh** (`"app"`).',
        pitfall: 'Quên cờ `isEnd` sẽ khiến `search("ap")` trả về `true` chỉ vì `"apple"` đã được insert trước đó!',
        localComplexity: 'O(1) khởi tạo node',
      },
      {
        id: 'tr-2',
        startLine: 13,
        endLine: 22,
        title: 'Thao tác Insert Tạo nhánh Lười (Lazy Allocation)',
        badge: 'Prefix Sharing',
        color: 'emerald',
        whatIsUsed: 'Duyệt từng ký tự `ch` của `word`, chỉ cấp phát `new TrieNode()` nếu nhánh chưa tồn tại.',
        methodApplied: 'Prefix Compression: mọi từ có chung tiền tố `"app"` đều dùng chung đúng 3 node đầu tiên.',
        whyHere: 'Độ phức tạp chỉ phụ thuộc vào chiều dài từ `L`, hoàn toàn không phụ thuộc vào số lượng từ đang có trong Trie.',
        pitfall: 'Không xử lý được trường hợp ghi đè từ trùng? Nhờ kiểm tra `!node.children.has(ch)` và set `node.isEnd = true`, `insert` hoàn toàn idempotent.',
        localComplexity: 'O(L) thời gian',
      },
      {
        id: 'tr-3',
        startLine: 29,
        endLine: 47,
        title: 'Bounded DFS với Cắt nhánh Sớm (Early Pruning)',
        badge: 'DFS + Early Stop',
        color: 'amber',
        whatIsUsed: 'Hàm nội bộ `dfs(node, path)` sắp xếp key chữ cái và kiểm tra `if (results.length >= limit) return;` ở cả đầu hàm lẫn sau mỗi nhánh con.',
        methodApplied: 'Lexicographical Subtree Traversal + Short-Circuit Pruning.',
        whyHere: 'Nếu cây con dưới `"a"` có 100,000 từ nhưng `limit = 5`, cắt nhánh sớm giúp chỉ duyệt đúng vài chục node thay vì toàn bộ 100,000 node!',
        pitfall: 'Quên kiểm tra `results.length >= limit` trong vòng `for` sẽ vẫn đệ quy vào nhánh kế tiếp không cần thiết. Trong production lớn, người ta còn cache sẵn Top-5 hot queries ngay tại từng `TrieNode` để trả về trong **O(P)** thay vì DFS!',
        localComplexity: 'O(P + số node thăm đến khi đủ limit)',
      },
      {
        id: 'tr-4',
        startLine: 49,
        endLine: 56,
        title: 'Helper Tái sử dụng `_findNode` (DRY Principle)',
        badge: 'Clean Code DRY',
        color: 'violet',
        whatIsUsed: 'Private helper `_findNode(str)` dùng chung cho cả `search` lẫn `suggest` (và `startsWith`).',
        methodApplied: 'Separation of Concerns: tách logic "di chuyển theo đường dẫn" khỏi logic "kiểm tra isEnd" hay "thu thập gợi ý".',
        whyHere: 'Trong phỏng vấn Big Tech, tách helper sạch đẹp như thế này giúp giảm 50% code lặp và thể hiện tư duy kiến trúc code chuẩn mực.',
        pitfall: 'Nhân bản vòng lặp đi cây ở 3 nơi khác nhau -> dễ sai sót đồng bộ khi sửa yêu cầu (ví dụ case-insensitive).',
        localComplexity: 'O(P)',
      },
    ],
    realWorldMappings: [
      {
        system: 'Google Search / Shopee Typeahead',
        whereUsed: 'Cached Top-K Trie',
        detail: 'Mỗi node trong Trie lưu thêm mảng top 5 từ khóa phổ biến nhất (theo frequency) để phục vụ gợi ý trong < 5ms không cần DFS lúc query.',
      },
      {
        system: 'Linux Kernel & Cloud Routers',
        whereUsed: 'Radix Tree / Compressed Trie (CIDR Routing)',
        detail: 'Tra cứu đường đi gói tin IP theo tiền tố dài nhất (Longest Prefix Match).',
      },
    ],
    followUps: [
      {
        question: 'Nếu cần gợi ý theo độ phổ biến (search frequency) thay vì alphabet, kiến trúc Trie thay đổi thế nào?',
        direction: 'Lưu thêm `weight/freq` ở nút lá và precompute/cache `topK` (bằng Min-Heap size K) tại mỗi node khi cập nhật offline, biến latency query thành O(P) tuyệt đối!',
      },
    ],
    testCases: [
      {
        id: 'tr-tc-1',
        name: 'Insert, Search chính xác và Suggest có limit',
        inputLabel: 'words=["app","apple","application","apt","bat"], suggest("app", 2)',
        expectedLabel: 'search("ap")=false, search("app")=true, suggest=["app","apple"]',
        verifyScript: `
          const trie = new AutocompleteTrie();
          ["apple","app","application","apt","bat"].forEach(w => trie.insert(w));
          const s1 = trie.search("ap");
          const s2 = trie.search("app");
          const sug = trie.suggest("app", 2);
          const ok = s1 === false && s2 === true && JSON.stringify(sug) === JSON.stringify(["app","apple"]);
          return { pass: ok, actual: JSON.stringify({ s1, s2, sug }), expected: '{"s1":false,"s2":true,"sug":["app","apple"]}' };
        `,
      },
      {
        id: 'tr-tc-2',
        name: 'Prefix không tồn tại',
        inputLabel: 'suggest("xyz", 3)',
        expectedLabel: '[]',
        verifyScript: `
          const trie = new AutocompleteTrie();
          trie.insert("hello");
          const sug = trie.suggest("xyz", 3);
          return { pass: JSON.stringify(sug) === "[]", actual: JSON.stringify(sug), expected: "[]" };
        `,
      },
      {
        id: 'tr-tc-3',
        name: 'Sắp xếp Alphabet bất kể thứ tự Insert',
        inputLabel: 'insert(["zebra","zone","zap","zero"]), suggest("z", 3)',
        expectedLabel: '["zap","zebra","zero"]',
        hidden: true,
        verifyScript: `
          const trie = new AutocompleteTrie();
          ["zebra","zone","zap","zero"].forEach(w => trie.insert(w));
          const sug = trie.suggest("z", 3);
          return { pass: JSON.stringify(sug) === JSON.stringify(["zap","zebra","zero"]), actual: JSON.stringify(sug), expected: '["zap","zebra","zero"]' };
        `,
      },
    ],
  },
];
