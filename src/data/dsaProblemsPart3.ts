import type { CodingProblem } from '../types';

export const DSA_PROBLEMS_PART3: CodingProblem[] = [
  {
    id: 'largest-rectangle-histogram',
    number: 19,
    track: 'dsa',
    topic: 'Stack & Queue',
    title: 'Largest Rectangle in Histogram',
    subtitle: 'Diện tích hình chữ nhật lớn nhất trong biểu đồ bằng Monotonic Increasing Stack + Sentinel 0',
    difficulty: 'Hard',
    companies: ['Google', 'Meta', 'Amazon', 'Microsoft'],
    primaryPattern: 'Monotonic Increasing Stack + Sentinel Flush (0)',
    techniques: ['Monotonic Increasing Stack', 'Right & Left Boundary Width', 'Sentinel 0 End Flush'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 35,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng `heights` biểu diễn chiều cao các cột liền kề nhau (mỗi cột rộng 1). Tìm **diện tích hình chữ nhật lớn nhất** có thể tạo ra trong biểu đồ cột.',
    realContext:
      'Bài Hard kinh điển của Monotonic Stack và là nền tảng để giải bài **Maximal Rectangle** trong ma trận nhị phân 2D (nhận diện vùng trống lớn nhất trên ảnh/layout).',
    constraints: ['1 <= heights.length <= 10^5', '0 <= heights[i] <= 10^4', 'Bắt buộc O(N)'],
    examples: [
      { input: 'heights = [2, 1, 5, 6, 2, 3]', output: '10', explanation: 'Hai cột cao 5 và 6 tạo hình chữ nhật cao 5 × rộng 2 = 10.' },
    ],
    signals: [
      { trigger: 'Mỗi cột `h` cần mở rộng tối đa sang trái/phải cho đến khi gặp **cột thấp hơn đầu tiên** (Previous/Next Smaller Element)', meaning: 'Cần tìm ranh giới nhỏ hơn gần nhất ở cả 2 phía trong O(1) amortized!', leadsTo: 'Monotonic Increasing Stack + cột giả cao `0` ở cuối để xả sạch stack' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Mở rộng từ mỗi cột i sang 2 phía', approach: 'Với từng cột, chạy trái/phải tìm biên thấp hơn.', timeComplexity: 'O(N²)', spaceComplexity: 'O(1)', bottleneckOrWin: 'TLE với 100,000 cột.' },
      { stage: 'Bước 2 — Monotonic Increasing Stack + Sentinel `0` (Optimal)', approach: 'Duy trì stack chỉ số có chiều cao tăng dần. Khi gặp cột thấp hơn top, ta biết ngay biên phải (`i`) và biên trái (`stack[top-1]`) của cột vừa pop!', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Tính diện tích đúng 1 lượt duy nhất, không cần vòng xả phụ sau `for` nhờ Sentinel 0!', isOptimal: true },
    ],
    starterCode: `function largestRectangleArea(heights) {\n  // Dùng Monotonic Increasing Stack lưu index + sentinel height = 0 ở cuối\n  \n}`,
    referenceSolution: `function largestRectangleArea(heights) {
  const stack = [];
  let maxArea = 0;

  for (let i = 0; i <= heights.length; i++) {
    const currH = i === heights.length ? 0 : heights[i];

    while (stack.length > 0 && currH < heights[stack[stack.length - 1]]) {
      const h = heights[stack.pop()];
      const leftBound = stack.length === 0 ? -1 : stack[stack.length - 1];
      const width = i - leftBound - 1;
      maxArea = Math.max(maxArea, h * width);
    }

    stack.push(i);
  }

  return maxArea;
}`,
    xrayAnnotations: [
      {
        id: 'lrh-1',
        startLine: 5,
        endLine: 6,
        title: 'Kỹ thuật Sentinel 0 (`i === heights.length ? 0 : heights[i]`)',
        badge: 'Sentinel Flush',
        color: 'cyan',
        mustUnderstand: 'Tại sao chạy vòng `for` tới tận `i <= heights.length` và giả lập `currH = 0` ở bước cuối? Vì chiều cao `0` nhỏ hơn mọi cột dương còn sót trong stack -> nó **ép xả sạch 100% stack** và tự động tính diện tích cho các cột kéo tới sát biên phải mà không cần viết lại vòng `while` lần 2!',
        dryRunTrace: 'Với `[2, 4]`: i=0 push 0; i=1 push 1; i=2 (`currH=0`) lần lượt pop cột 4 (`width=1, area=4`) rồi cột 2 (`width=2, area=4`).',
        whatIsUsed: 'Điều kiện `i <= heights.length` và toán tử 3 ngôi gán `0`.',
        methodApplied: 'Sentinel Boundary Trick (giảm 50% code & tránh bug quên xả stack).',
        whyHere: 'Không cần copy hay `push(0)` làm đột biến (mutate) mảng `heights` đầu vào!',
        pitfall: 'Quên xử lý các cột còn lại trong stack khi mảng tăng dần `[1, 2, 3, 4]` -> trả sai `0`!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lrh-2',
        startLine: 8,
        endLine: 13,
        title: 'Công thức Độ rộng `i - leftBound - 1` (Hiểu bản chất 2 Biên!)',
        badge: 'Width Formula',
        color: 'amber',
        mustUnderstand: 'Khi cột `h` bị pop ở vị trí `i`, hãy hiểu 2 ranh giới chặn nó:\n- **Biên phải đầu tiên thấp hơn `h`** chính là `i`.\n- **Biên trái đầu tiên thấp hơn `h`** chính là phần tử mới nằm ngay dưới nó trong stack (`stack[top]`, hoặc `-1` nếu stack rỗng vì không có cột nào thấp hơn ở bên trái!).\nDo đó đoạn mở rộng hợp lệ là `(leftBound + 1) .. (i - 1)`, có chiều rộng chính xác là **`i - leftBound - 1`**!',
        dryRunTrace: '`[2,1,5,6,2,3]` tại `i=4 (h=2)`: pop `6` (left=2 -> width `4-2-1=1`, area=6), rồi pop `5` (left=1 -> width `4-1-1=2`, area=10)!',
        whatIsUsed: '`const leftBound = stack.length === 0 ? -1 : stack[stack.length - 1]; const width = i - leftBound - 1;`.',
        methodApplied: 'Previous Smaller + Next Smaller Simultaneous Resolution.',
        whyHere: 'Đây là công thức quan trọng nhất bài — hiểu rõ 2 biên mở `(leftBound, i)` sẽ không bao giờ nhầm công thức `+1/-1`!',
        pitfall: 'Nhầm `width = i - poppedIndex` là SAI! Ví dụ `[5, 6, 2]`: cột `2` mở rộng ngược cả sang trái qua `6` và `5` (tới `leftBound = -1`), nên phải dùng `leftBound` chứ không phải `poppedIndex`!',
        localComplexity: 'Amortized O(N)',
      },
    ],
    realWorldMappings: [
      { system: 'Computer Vision / UI Layout Solvers', whereUsed: 'Maximal Free Rectangle Detection', detail: 'Áp dụng Histogram trên từng hàng của ma trận 2D để tìm vùng chữ nhật trống lớn nhất đặt widget/quảng cáo.' },
    ],
    followUps: [
      { question: 'Làm sao giải bài Maximal Rectangle trên ma trận nhị phân 2D (0/1)?', direction: 'Tích lũy chiều cao cột `1` liên tiếp cho từng hàng `row` rồi gọi chính hàm `largestRectangleArea(heights)` cho mỗi hàng -> tổng O(R × C)!' },
    ],
    testCases: [
      { id: 'lrh-t1', name: 'Biểu đồ kinh điển', inputLabel: '[2,1,5,6,2,3]', expectedLabel: '10', verifyScript: `const a = largestRectangleArea([2,1,5,6,2,3]); return { pass: a===10, actual: String(a), expected: '10' };` },
      { id: 'lrh-t2', name: 'Mảng tăng dần (test sentinel xả stack)', inputLabel: '[2,4]', expectedLabel: '4', verifyScript: `const a = largestRectangleArea([2,4]); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'lrh-t3', name: 'Cột thấp mở rộng ngược sang trái', inputLabel: '[5,6,2]', expectedLabel: '10', hidden: true, verifyScript: `const a = largestRectangleArea([5,6,2]); return { pass: a===10, actual: String(a), expected: '10' };` },
    ],
  },
  {
    id: 'floyd-cycle-entry',
    number: 20,
    track: 'dsa',
    topic: 'Linked List & Pointers',
    title: 'Find Duplicate / Cycle Entry (Floyd’s Algorithm)',
    subtitle: 'Tìm điểm bắt đầu chu trình trong O(N) Time và O(1) Space bằng Rùa & Thỏ',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Microsoft', 'Amazon'],
    primaryPattern: 'Floyd’s Tortoise & Hare (2-Phase Cycle Detection)',
    techniques: ['Fast & Slow Pointers', 'Functional Graph Mapping', 'Phase 2 Entry Convergence', 'O(1) Space'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(1)',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng `nums` gồm `n + 1` số nguyên nằm trong đoạn `[1, n]` (nguyên lý Dirichlet đảm bảo có đúng 1 số bị lặp lại). Hãy tìm số bị lặp đó **KHÔNG sửa mảng gốc** và chỉ dùng **O(1) bộ nhớ phụ**!\n\nBí mật: Coi `index -> nums[index]` như con trỏ `.next` của Linked List! Số bị lặp chính là **điểm nhập vòng (Cycle Entry)** có 2 mũi tên trỏ vào.',
    realContext:
      'Thuật toán Floyd Tortoise & Hare được dùng để phát hiện vòng lặp tham chiếu trong Linked List, Garbage Collector, kiểm tra chu kỳ bộ sinh số giả ngẫu nhiên (PRNG) và Pollard’s Rho factorization.',
    constraints: ['1 <= n <= 10^5', 'KHÔNG dùng Set/Map O(N) và KHÔNG sửa mảng gốc'],
    examples: [
      { input: 'nums = [1, 3, 4, 2, 2]', output: '2', explanation: 'Đường đi: 0 -> 1 -> 3 -> 2 -> 4 -> 2 (vòng lặp bắt đầu tại 2!).' },
    ],
    signals: [
      { trigger: '"tìm số trùng / điểm bắt đầu chu trình" + "cấm dùng Set O(N), cấm sửa mảng"', meaning: 'Ánh xạ `x -> nums[x]` tạo ra một Linked List có chu trình tại đúng giá trị trùng lặp!', leadsTo: 'Floyd’s 2-Phase Tortoise & Hare (O(1) Space)' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng Set hoặc Sort', approach: 'Lưu vào Set tốn O(N) RAM; Sort làm biến đổi mảng gốc.', timeComplexity: 'O(N) / O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Vi phạm ràng buộc O(1) space & read-only.' },
      { stage: 'Bước 2 — Floyd’s 2-Phase Tortoise & Hare (Optimal)', approach: 'Pha 1: `slow` đi 1 bước, `fast` đi 2 bước tới khi gặp nhau trong vòng. Pha 2: đặt 1 con trỏ về 0, cả hai đi cùng 1 bước sẽ gặp nhau ĐÚNG tại điểm nhập vòng!', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Kỳ quan toán học O(1) bộ nhớ — chứng minh công thức `2(F+a) = F+a+kC => F = kC - a` sẽ khiến interviewer ấn tượng mạnh!', isOptimal: true },
    ],
    starterCode: `function findDuplicate(nums) {\n  // Coi i -> nums[i] là con trỏ next của Linked List; dùng Floyd 2 pha!\n  \n}`,
    referenceSolution: `function findDuplicate(nums) {
  let slow = nums[0];
  let fast = nums[nums[0]];

  while (slow !== fast) {
    slow = nums[slow];
    fast = nums[nums[fast]];
  }

  let finder = 0;
  while (finder !== slow) {
    finder = nums[finder];
    slow = nums[slow];
  }

  return finder;
}`,
    xrayAnnotations: [
      {
        id: 'fce-1',
        startLine: 2,
        endLine: 8,
        title: 'Pha 1 — Gặp nhau bên trong Chu trình (Rùa 1 bước, Thỏ 2 bước)',
        badge: 'Phase 1: Intersection',
        color: 'cyan',
        mustUnderstand: 'Hiểu phép mô hình hóa đồ thị hàm: bắt đầu từ `0` (không có số nào trong `[1..n]` trỏ về `0` nên `0` chắc chắn nằm ngoài vòng). `slow = nums[slow]` là đi 1 bước, `fast = nums[nums[fast]]` là đi 2 bước. Vì thỏ nhanh hơn rùa đúng 1 bước mỗi lượt, chúng CHẮC CHẮN gặp nhau bên trong chu trình!',
        dryRunTrace: '`[1,3,4,2,2]`: bước 1 `slow=1, fast=3`; bước 2 `slow=3, fast=4`; bước 3 `slow=2, fast=2` -> gặp nhau tại `2`!',
        whatIsUsed: 'Hai chỉ số `slow` và `fast` khởi tạo sau bước nhảy đầu tiên từ `0`.',
        methodApplied: 'Floyd Phase 1 Cycle Detection.',
        whyHere: 'Khởi tạo `slow = nums[0], fast = nums[nums[0]]` giúp vào thẳng vòng `while (slow !== fast)` mà không cần `do...while`.',
        pitfall: 'Khởi tạo `slow = 0, fast = 0` rồi viết `while (slow !== fast)` sẽ không chạy vòng lặp nào!',
        localComplexity: 'O(N) time, O(1) space',
      },
      {
        id: 'fce-2',
        startLine: 10,
        endLine: 16,
        title: 'Pha 2 — Chứng minh Toán học Tìm đúng Điểm Nhập vòng (`finder = 0`)',
        badge: 'Phase 2: Entry Proof',
        color: 'amber',
        mustUnderstand: 'Tại sao đặt `finder = 0` rồi cho cả `finder` và `slow` đi **cùng tốc độ 1 bước** lại gặp nhau ĐÚNG ở điểm nhập vòng?\nGọi `F` = quãng đường từ 0 tới cửa vòng, `C` = chu vi vòng, `a` = khoảng từ cửa vòng tới điểm gặp Pha 1.\nQuãng đường Thỏ = 2 × Rùa => `F + a + kC = 2(F + a)` => **`F = kC - a`**!\nNghĩa là đi `F` bước từ `0` sẽ tới cửa vòng, và đi `F = kC - a` bước từ điểm gặp `a` cũng vừa khít chạm đúng cửa vòng!',
        dryRunTrace: 'Từ `finder=0` và `slow=meetingPoint`, cả hai tiến từng bước `x = nums[x]` và chạm nhau tại đúng giá trị bị trùng `2`.',
        whatIsUsed: 'Con trỏ `finder = 0` và `slow` cùng tiến 1 bước mỗi lượt.',
        methodApplied: 'Modular Distance Congruence (`F ≡ -a (mod C)`).',
        whyHere: 'Hoạt động giống hệt cho cả bài **Linked List Cycle II (`detectCycle`)**!',
        pitfall: 'Đặt `finder = nums[0]` thay vì `0` sẽ lệch đúng 1 bước và làm 2 con trỏ chạy đuổi nhau vô hạn!',
        localComplexity: 'O(N) time, O(1) space',
      },
    ],
    realWorldMappings: [
      { system: 'Linked List / Pointer Graph Sanitizers', whereUsed: 'Memory Cycle Detection', detail: 'Phát hiện vòng tham chiếu vô hạn trong cấu trúc con trỏ mà không tốn thêm bảng hash visited.' },
    ],
    followUps: [
      { question: 'Bài này liên quan trực tiếp đến Linked List Cycle II như thế nào?', direction: 'Giống hệt 100%! Chỉ đổi `nums[x]` thành `node.next` và `0` thành `head`.' },
    ],
    testCases: [
      { id: 'fce-t1', name: 'Test chuẩn', inputLabel: '[1,3,4,2,2]', expectedLabel: '2', verifyScript: `const a = findDuplicate([1,3,4,2,2]); return { pass: a===2, actual: String(a), expected: '2' };` },
      { id: 'fce-t2', name: 'Trùng nhiều hơn 2 lần', inputLabel: '[3,1,3,4,2]', expectedLabel: '3', verifyScript: `const a = findDuplicate([3,1,3,4,2]); return { pass: a===3, actual: String(a), expected: '3' };` },
      { id: 'fce-t3', name: 'Tất cả phần tử đều là số trùng', inputLabel: '[2,2,2,2,2]', expectedLabel: '2', hidden: true, verifyScript: `const a = findDuplicate([2,2,2,2,2]); return { pass: a===2, actual: String(a), expected: '2' };` },
    ],
  },
  {
    id: 'binary-tree-level-order',
    number: 21,
    track: 'dsa',
    topic: 'Trees & BST',
    title: 'Binary Tree Level Order Traversal',
    subtitle: 'Duyệt cây nhị phân theo từng tầng bằng BFS Level-Size Snapshot',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Microsoft', 'Bloomberg'],
    primaryPattern: 'Tree BFS + Level-Size Snapshot Queue',
    techniques: ['FIFO Queue (Head Pointer)', 'Freeze `levelSize` Before Loop', 'Level Grouping'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(W) (max width)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Cho nút gốc `root` của cây nhị phân (`{ val, left, right }`). Trả về mảng 2 chiều chứa giá trị các nút theo **từng tầng từ trên xuống dưới, từ trái sang phải**.',
    realContext:
      'Mẫu "BFS đóng băng kích thước tầng (`levelSize`)" là xương sống cho 10+ bài cây & đồ thị: Right Side View, Zigzag Level Order, Minimum Depth, và Shortest Path theo số bước (hops).',
    constraints: ['Số nút trong khoảng [0, 2000]', 'Không dùng `Array.shift()` O(N) trong BFS'],
    examples: [
      { input: 'root = [3, 9, 20, null, null, 15, 7]', output: '[[3], [9, 20], [15, 7]]', explanation: 'Tầng 0: [3], Tầng 1: [9, 20], Tầng 2: [15, 7].' },
    ],
    signals: [
      { trigger: '"theo từng tầng (level by level)" / "bên phải nhất mỗi tầng" / "khoảng cách ngắn nhất"', meaning: 'Cần xử lý trọn vẹn tầng `d` trước khi sang tầng `d + 1`.', leadsTo: 'BFS Queue + đóng băng `levelSize = queue.length - head` ở đầu mỗi tầng' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — BFS cơ bản không phân tầng', approach: 'Chỉ đẩy con vào queue nhưng không tách được tầng nào ra tầng đó.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Không gom được thành mảng 2 chiều theo tầng.' },
      { stage: 'Bước 2 — BFS Level-Size Snapshot (Optimal)', approach: 'Ở đầu mỗi vòng `while`, chốt cứng `levelSize = queue.length - head`, chỉ duyệt đúng `levelSize` nút thuộc tầng hiện tại rồi đẩy con của chúng vào cuối queue cho tầng sau.', timeComplexity: 'O(N)', spaceComplexity: 'O(W)', bottleneckOrWin: 'Cực sạch, chuẩn mực cho mọi bài BFS phân lớp!', isOptimal: true },
    ],
    starterCode: `function levelOrder(root) {\n  // root có dạng { val, left, right } hoặc null\n  \n}`,
    referenceSolution: `function levelOrder(root) {
  if (!root) return [];

  const result = [];
  const queue = [root];
  let head = 0;

  while (head < queue.length) {
    const levelSize = queue.length - head;
    const level = [];

    for (let i = 0; i < levelSize; i++) {
      const node = queue[head++];
      level.push(node.val);
      if (node.left) queue.push(node.left);
      if (node.right) queue.push(node.right);
    }

    result.push(level);
  }

  return result;
}`,
    xrayAnnotations: [
      {
        id: 'btlo-1',
        startLine: 2,
        endLine: 6,
        title: 'Guard `root === null` & Queue O(1) với Con trỏ `head`',
        badge: 'O(1) BFS Queue',
        color: 'cyan',
        mustUnderstand: 'Luôn kiểm tra `if (!root) return []` trước khi nhét `root` vào queue (nếu nhét `null` vào, `queue.length` là 1 và sẽ lỗi `node.val`!). Dùng con trỏ `head` tránh `queue.shift()` O(N).',
        dryRunTrace: 'Khởi tạo `queue = [Node(3)]`, `head = 0`.',
        whatIsUsed: 'Guard clause + mảng `queue` + chỉ số `head`.',
        methodApplied: 'Safe BFS Initialization.',
        whyHere: 'Đảm bảo BFS đạt chuẩn tuyến tính O(N).',
        pitfall: 'Quên `if (!root) return []` sẽ ném TypeError ngay trên cây rỗng `null`.',
        localComplexity: 'O(1)',
      },
      {
        id: 'btlo-2',
        startLine: 8,
        endLine: 20,
        title: 'Đóng băng `levelSize = queue.length - head` — Chìa khóa Phân tầng!',
        badge: 'Level Snapshot',
        color: 'emerald',
        mustUnderstand: 'Trong vòng `for`, ta liên tục `queue.push(node.left/right)` nên `queue.length` sẽ TĂNG LÊN! Việc lưu cứng `const levelSize = queue.length - head` **TRƯỚC vòng `for`** chính là bức tường ngăn cách chính xác giữa tầng hiện tại và tầng kế tiếp!',
        dryRunTrace: 'Đầu tầng 1: `queue=[3, 9, 20]`, `head=1` -> `levelSize = 3 - 1 = 2`. Vòng `for` lấy đúng `9` và `20`, đẩy `15, 7` cho tầng 2!',
        whatIsUsed: '`const levelSize = queue.length - head;` và vòng `for (let i = 0; i < levelSize; i++)`.',
        methodApplied: 'Layered BFS Barrier.',
        whyHere: 'Biến đổi cực dễ sang Right Side View (chỉ lấy `i === levelSize - 1`) hoặc Zigzag (đảo tầng lẻ)!',
        pitfall: 'Viết `for (let i = 0; i < queue.length - head; i++)` sẽ làm giới hạn thay đổi động khi push -> gộp nhầm tất cả các tầng thành 1!',
        localComplexity: 'O(N) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'Social Network Degrees (LinkedIn 1st/2nd/3rd)', whereUsed: 'Hop-Limited BFS', detail: 'Duyệt bạn bè theo từng vòng kết nối (1 hop, 2 hops, 3 hops).' },
    ],
    followUps: [
      { question: 'Làm sao giải bài Binary Tree Right Side View từ chính code này?', direction: 'Giữ nguyên 100% khung code, chỉ cần `if (i === levelSize - 1) result.push(node.val)`!' },
    ],
    testCases: [
      { id: 'btlo-t1', name: 'Cây 3 tầng chuẩn', inputLabel: '[3,9,20,null,null,15,7]', expectedLabel: '[[3],[9,20],[15,7]]', verifyScript: `const t = {val:3,left:{val:9,left:null,right:null},right:{val:20,left:{val:15,left:null,right:null},right:{val:7,left:null,right:null}}}; const a = levelOrder(t); return { pass: JSON.stringify(a)==='[[3],[9,20],[15,7]]', actual: JSON.stringify(a), expected: '[[3],[9,20],[15,7]]' };` },
      { id: 'btlo-t2', name: 'Cây rỗng null', inputLabel: 'null', expectedLabel: '[]', verifyScript: `const a = levelOrder(null); return { pass: JSON.stringify(a)==='[]', actual: JSON.stringify(a), expected: '[]' };` },
    ],
  },
  {
    id: 'validate-bst',
    number: 22,
    track: 'dsa',
    topic: 'Trees & BST',
    title: 'Validate Binary Search Tree',
    subtitle: 'Kiểm chứng cây tìm kiếm nhị phân bằng Bất biến Khoảng `(min, max)`',
    difficulty: 'Medium',
    companies: ['Meta', 'Amazon', 'Google', 'Bloomberg'],
    primaryPattern: 'Top-Down DFS with Range Bounds `(min, max)`',
    techniques: ['Global Subtree Invariant', 'Strict Inequality Bounds', 'Top-Down State Propagation'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(H) call stack',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Cho gốc `root` của cây nhị phân, kiểm tra xem nó có phải là **Binary Search Tree (BST)** hợp lệ hay không:\n- **TOÀN BỘ cây con trái** phải nhỏ hơn hẳn `node.val`.\n- **TOÀN BỘ cây con phải** phải lớn hơn hẳn `node.val`.',
    realContext:
      'BST & B+Tree là cấu trúc chỉ mục của mọi Database (MySQL/PostgreSQL). Bài này phơi bày ngay sự khác biệt giữa người hiểu **bất biến toàn cục (global invariant)** với người chỉ kiểm tra cục bộ cha-con.',
    constraints: ['Không được chỉ kiểm tra `left.val < node.val < right.val` (BẪY KINH ĐIỂN!)'],
    examples: [
      { input: 'root = [5, 1, 4, null, null, 3, 6]', output: 'false', explanation: 'Nút 4 ở nhánh phải nhỏ hơn 5.' },
      { input: 'root = [5, 4, 6, null, null, 3, 7]', output: 'false', explanation: 'Bẫy kinh điển: 3 < 6 (hợp lệ cục bộ) nhưng 3 < 5 (vi phạm vì nằm ở nhánh phải của 5!).' },
    ],
    signals: [
      { trigger: 'Ràng buộc của nút con phụ thuộc vào **toàn bộ tổ tiên phía trên**', meaning: 'Kiểm tra cục bộ 1 tầng là SAI -> phải truyền ràng buộc biên `(min, max)` từ trên xuống!', leadsTo: 'Top-Down DFS `validate(node, min, max)`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Kiểm tra cục bộ `left < node < right` (SAI!)', approach: 'Chỉ so nút cha với 2 con trực tiếp.', timeComplexity: 'O(N)', spaceComplexity: 'O(H)', bottleneckOrWin: 'Bị đánh trượt ngay bởi cây `[5, 4, 6, null, null, 3, 7]`!' },
      { stage: 'Bước 2 — Top-Down Range Bounds `(min, max)` (Optimal)', approach: 'Truyền khoảng mở `(min, max)` xuống từng nút: rẽ trái siết cận trên `max = node.val`, rẽ phải siết cận dưới `min = node.val`.', timeComplexity: 'O(N)', spaceComplexity: 'O(H)', bottleneckOrWin: 'Siêu gọn 8 dòng, chứng minh trọn vẹn bất biến toàn cục!', isOptimal: true },
    ],
    starterCode: `function isValidBST(root) {\n  // Truyền khoảng hợp lệ (min, max) từ trên xuống bằng DFS\n  \n}`,
    referenceSolution: `function isValidBST(root) {
  const validate = (node, min, max) => {
    if (!node) return true;
    if (node.val <= min || node.val >= max) return false;

    return (
      validate(node.left, min, node.val) &&
      validate(node.right, node.val, max)
    );
  };

  return validate(root, -Infinity, Infinity);
}`,
    xrayAnnotations: [
      {
        id: 'vbst-1',
        startLine: 2,
        endLine: 4,
        title: 'Kiểm tra Vi phạm Khoảng Mở `(min, max)` bằng Dấu `<=` và `>=`',
        badge: 'Strict Range Invariant',
        color: 'rose',
        mustUnderstand: 'BST chuẩn yêu cầu **lớn hơn/nhỏ hơn NGHIÊM NGẶT** (không cho giá trị bằng nhau), nên điều kiện lỗi là `node.val <= min || node.val >= max`. Khởi tạo bằng `-Infinity` và `Infinity` giúp xử lý đúng cả khi `node.val === -2^31`!',
        dryRunTrace: 'Tại nút 3 (con trái của 6, nhánh phải của 5): khoảng hợp lệ là `(5, 6)` -> `3 <= 5` -> trả ngay `false`!',
        whatIsUsed: '`-Infinity`, `Infinity`, và điều kiện biên mở.',
        methodApplied: 'Top-Down Constraint Propagation.',
        whyHere: 'Mỗi nút chỉ cần kiểm tra đúng 1 bất đẳng thức là đủ đại diện cho mọi tổ tiên phía trên nó!',
        pitfall: 'Dùng `Number.MIN_SAFE_INTEGER` rồi gặp bài có giá trị trùng biên hoặc quên dấu `=` (cho phép trùng lặp) sẽ fail edge-case.',
        localComplexity: 'O(1) mỗi nút',
      },
      {
        id: 'vbst-2',
        startLine: 6,
        endLine: 9,
        title: 'Quy tắc Siết Biên khi Rẽ Trái / Rẽ Phải',
        badge: 'Bound Narrowing',
        color: 'cyan',
        mustUnderstand: 'Khi rẽ sang **trái**, mọi nút bên dưới phải nhỏ hơn `node.val` -> siết cận trên: `(min, node.val)`. Khi rẽ sang **phải**, mọi nút bên dưới phải lớn hơn `node.val` -> siết cận dưới: `(node.val, max)`.',
        dryRunTrace: '5 `(-∞, +∞)` -> rẽ phải tới 6 `(5, +∞)` -> rẽ trái tới 3 `(5, 6)` -> vi phạm!',
        whatIsUsed: 'Short-circuit `&&` kết hợp 2 nhánh đệ quy.',
        methodApplied: 'Divide & Conquer with Inherited Bounds.',
        whyHere: 'Toán tử `&&` dừng ngay lập tức khi nhánh trái phát hiện vi phạm (early exit).',
        pitfall: 'Truyền nhầm `(node.val, max)` cho nhánh trái!',
        localComplexity: 'O(N) time, O(H) space',
      },
    ],
    realWorldMappings: [
      { system: 'PostgreSQL / SQLite B-Tree Integrity Check', whereUsed: 'Index Key Ordering Verification', detail: 'Công cụ `amcheck` kiểm tra toàn bộ khóa con trong mỗi trang B-Tree nằm đúng phạm vi `[lowKey, highKey]` của nút cha.' },
    ],
    followUps: [
      { question: 'Có cách giải thứ 2 không dùng `(min, max)` không?', direction: 'Duyệt **In-Order Traversal (Left → Node → Right)**: một cây là BST hợp lệ khi và chỉ khi dãy In-Order tăng dần nghiêm ngặt (`curr > prev`)!' },
    ],
    testCases: [
      { id: 'vbst-t1', name: 'BST hợp lệ', inputLabel: '[2,1,3]', expectedLabel: 'true', verifyScript: `const t = {val:2,left:{val:1,left:null,right:null},right:{val:3,left:null,right:null}}; return { pass: isValidBST(t)===true, actual: String(isValidBST(t)), expected: 'true' };` },
      { id: 'vbst-t2', name: 'Bẫy cục bộ đúng nhưng toàn cục sai [5,4,6,null,null,3,7]', inputLabel: '[5,4,6,null,null,3,7]', expectedLabel: 'false', verifyScript: `const t = {val:5,left:{val:4,left:null,right:null},right:{val:6,left:{val:3,left:null,right:null},right:{val:7,left:null,right:null}}}; return { pass: isValidBST(t)===false, actual: String(isValidBST(t)), expected: 'false' };` },
      { id: 'vbst-t3', name: 'Giá trị trùng nhau (vi phạm strict)', inputLabel: '[2,2,2]', expectedLabel: 'false', hidden: true, verifyScript: `const t = {val:2,left:{val:2,left:null,right:null},right:{val:2,left:null,right:null}}; return { pass: isValidBST(t)===false, actual: String(isValidBST(t)), expected: 'false' };` },
    ],
  },
  {
    id: 'lowest-common-ancestor',
    number: 23,
    track: 'dsa',
    topic: 'Trees & BST',
    title: 'Lowest Common Ancestor (LCA)',
    subtitle: 'Tìm tổ tiên chung gần nhất trên cây nhị phân bằng Post-Order Bottom-Up DFS',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'Amazon', 'Microsoft'],
    primaryPattern: 'Post-Order Bottom-Up DFS (Signal Bubbling)',
    techniques: ['Post-Order Recursion', 'Null / Match Bubbling', 'Single-Pass O(N)'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(H)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho cây nhị phân có các giá trị phân biệt `root` và 2 giá trị `pVal`, `qVal` đều tồn tại trong cây. Tìm **giá trị của nút tổ tiên chung thấp nhất (Lowest Common Ancestor)** của chúng (một nút được phép là tổ tiên của chính nó).',
    realContext:
      'Thuật toán LCA là cốt lõi của **`git merge-base`** (tìm commit gốc chung gần nhất giữa 2 nhánh Git) và định tuyến phân cấp trong DOM / File System.',
    constraints: ['Mọi nút có giá trị duy nhất', 'pVal và qVal đều tồn tại trong cây'],
    examples: [
      { input: 'tree = [3,5,1,6,2,0,8], pVal = 5, qVal = 1', output: '3', explanation: '5 nằm nhánh trái, 1 nằm nhánh phải của 3 -> LCA là 3.' },
      { input: 'tree = [3,5,1,6,2,0,8], pVal = 5, qVal = 2', output: '5', explanation: '2 nằm dưới 5 -> chính 5 là LCA.' },
    ],
    signals: [
      { trigger: 'Cần tổng hợp thông tin từ **cả nhánh trái và nhánh phải** rồi mới ra quyết định ở nút cha', meaning: 'Phải hỏi 2 cây con trước -> Post-Order Traversal (Bottom-Up)!', leadsTo: 'DFS trả về nút tìm thấy; nếu cả `left` và `right` đều khác `null`, nút hiện tại chính là LCA!' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Tìm đường đi từ root tới p và q rồi so sánh 2 mảng', approach: 'Lưu 2 path rồi tìm điểm rẽ cuối cùng.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Đúng nhưng rườm rà và tốn 2 mảng path.' },
      { stage: 'Bước 2 — Post-Order Bottom-Up DFS (Optimal)', approach: 'Mỗi nút báo lên cha: "tôi tìm thấy p, q hay chính là LCA". Nếu cả 2 nhánh đều báo có -> tôi là LCA!', timeComplexity: 'O(N)', spaceComplexity: 'O(H)', bottleneckOrWin: 'Kinh điển chỉ 9 dòng code — cực kỳ thanh lịch!', isOptimal: true },
    ],
    starterCode: `function lowestCommonAncestor(root, pVal, qVal) {\n  // Trả về giá trị (val) của nút LCA\n  \n}`,
    referenceSolution: `function lowestCommonAncestor(root, pVal, qVal) {
  const dfs = (node) => {
    if (!node) return null;
    if (node.val === pVal || node.val === qVal) return node;

    const left = dfs(node.left);
    const right = dfs(node.right);

    if (left && right) return node;
    return left ?? right;
  };

  const lca = dfs(root);
  return lca ? lca.val : null;
}`,
    xrayAnnotations: [
      {
        id: 'lca-1',
        startLine: 3,
        endLine: 4,
        title: 'Base Case Cắt nhánh Sớm: Gặp `pVal` hoặc `qVal` là Báo lên Ngay!',
        badge: 'Early Signal Return',
        color: 'cyan',
        mustUnderstand: 'Hãy tự hỏi: "Nếu `q` nằm NGAY BÊN DƯỚI `p`, ta trả `p` lên ngay mà không duyệt tiếp xuống dưới `p` có sao không?"\n**KHÔNG SAO CẢ!** Vì nếu `q` nằm dưới `p`, thì nhánh kia của tổ tiên sẽ trả về `null`, nên `p` cứ thế nổi lên tận gốc và trở thành đáp án LCA chính xác!',
        dryRunTrace: 'Với `p=5, q=2` (2 là con của 5): gặp `5` trả `Node(5)` ngay; nhánh phải của `3` trả `null` -> `3` trả `left ?? right = Node(5)`!',
        whatIsUsed: '`if (node.val === pVal || node.val === qVal) return node;`.',
        methodApplied: 'Bottom-Up Signal Short-Circuit.',
        whyHere: 'Xử lý gọn cả 2 trường hợp (cùng nhánh và khác nhánh) bằng đúng 1 dòng!',
        pitfall: 'Cẩn thận khi phỏng vấn hỏi Follow-up: "Nếu p hoặc q CÓ THỂ KHÔNG tồn tại trong cây thì sao?" -> Lúc đó KHÔNG được cắt nhánh sớm, phải đếm đủ cả 2 nút tìm thấy!',
        localComplexity: 'O(1)',
      },
      {
        id: 'lca-2',
        startLine: 6,
        endLine: 10,
        title: 'Điểm Hội tụ Post-Order (`if (left && right) return node`)',
        badge: 'Post-Order Merge',
        color: 'amber',
        mustUnderstand: 'Nếu `left !== null` VÀ `right !== null`, điều đó chứng minh một mục tiêu nằm bên trái và mục tiêu kia nằm bên phải -> **`node` chính là giao điểm thấp nhất (LCA)**! Còn nếu chỉ 1 bên khác `null`, ta chuyển tiếp tín hiệu đó (`left ?? right`) lên cho cha.',
        dryRunTrace: 'Với `p=5, q=1`: tại nút `3`, `left = Node(5)`, `right = Node(1)` -> cả hai khác null -> trả `Node(3)`!',
        whatIsUsed: 'Gọi đệ quy `left`, `right` trước rồi kiểm tra `if (left && right)`.',
        methodApplied: 'Post-Order Aggregation.',
        whyHere: 'Mỗi nút thăm tối đa 1 lần -> O(N).',
        pitfall: 'Nhầm thứ tự Pre-Order vs Post-Order: ở đây BẮT BUỘC đợi kết quả từ cả `left` và `right` mới kết luận được.',
        localComplexity: 'O(N) time, O(H) stack',
      },
    ],
    realWorldMappings: [
      { system: 'Git Version Control', whereUsed: '`git merge-base` (DAG LCA)', detail: 'Tìm commit tổ tiên chung gần nhất để thực hiện 3-way merge.' },
    ],
    followUps: [
      { question: 'Nếu cây là Binary Search Tree (BST) thì tối ưu thêm được gì?', direction: 'Không cần duyệt cả 2 nhánh! Nếu cả `p` và `q` nhỏ hơn `node.val` thì đi trái; lớn hơn thì đi phải; nằm 2 phía thì `node` là LCA -> O(H) time, O(1) space lặp!' },
    ],
    testCases: [
      { id: 'lca-t1', name: 'Hai nút nằm 2 nhánh khác nhau', inputLabel: 'tree=[3,5,1,6,2,0,8], p=5, q=1', expectedLabel: '3', verifyScript: `const t={val:3,left:{val:5,left:{val:6,left:null,right:null},right:{val:2,left:null,right:null}},right:{val:1,left:{val:0,left:null,right:null},right:{val:8,left:null,right:null}}}; const a=lowestCommonAncestor(t,5,1); return { pass: a===3, actual: String(a), expected: '3' };` },
      { id: 'lca-t2', name: 'Một nút là tổ tiên của nút kia', inputLabel: 'tree=[3,5,1,6,2,0,8], p=5, q=2', expectedLabel: '5', verifyScript: `const t={val:3,left:{val:5,left:{val:6,left:null,right:null},right:{val:2,left:null,right:null}},right:{val:1,left:{val:0,left:null,right:null},right:{val:8,left:null,right:null}}}; const a=lowestCommonAncestor(t,5,2); return { pass: a===5, actual: String(a), expected: '5' };` },
    ],
  },
  {
    id: 'serialize-deserialize-tree',
    number: 24,
    track: 'dsa',
    topic: 'Trees & BST',
    title: 'Serialize & Deserialize Binary Tree',
    subtitle: 'Mã hóa cây thành chuỗi & khôi phục nguyên vẹn 100% bằng Preorder + Null Marker `#`',
    difficulty: 'Hard',
    companies: ['Google', 'Meta', 'Uber', 'LinkedIn'],
    primaryPattern: 'Preorder DFS + Explicit Null Marker (`#`) + Cursor Deserializer',
    techniques: ['Preorder Serialization', 'Null Sentinel `#`', 'Cursor Index O(N) Deserialization'],
    timeComplexity: 'O(N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 30,
    interviewFrequency: 'Cao',
    description:
      'Hãy viết 2 hàm `serialize(root)` (chuyển cây nhị phân thành chuỗi) và `deserialize(data)` (khôi phục chính xác cấu trúc cây gốc từ chuỗi đó). Lưu ý cây có thể lệch hẳn sang một phía hoặc chứa giá trị âm.',
    realContext:
      'Serialization / Deserialization (Protobuf, JSON, AST Snapshot, Network RPC) là kỹ năng thiết kế hệ thống cốt lõi: làm sao biến cấu trúc con trỏ trong RAM thành byte stream phẳng mà không mất hình dạng topo!',
    constraints: ['Không dùng `JSON.stringify` trên object cây', 'Phải đạt O(N) cho cả serialize và deserialize'],
    examples: [
      { input: 'tree = [1, 2, 3, null, null, 4, 5]', output: 'serialize -> "1,2,#,#,3,4,#,#,5,#,#" -> deserialize ra đúng cây gốc', explanation: 'Nhờ ký hiệu `#` đánh dấu nút null, duy nhất 1 lượt duyệt Preorder là đủ tái tạo chính xác 100% cây.' },
    ],
    signals: [
      { trigger: 'Chuyển cấu trúc cây/đồ thị sang chuỗi phẳng rồi dựng lại chính xác', meaning: 'Preorder bình thường không phân biệt được ranh giới cây con nếu bỏ qua `null`. Thêm marker `#` cho mọi nút `null` biến chuỗi thành biểu diễn duy nhất 1-1!', leadsTo: 'Preorder DFS ghi `#` cho null + Con trỏ `idx` tăng dần khi đọc lại' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Lưu mảng kiểu Heap (2i+1, 2i+2)', approach: 'Đánh số vị trí như cây đầy đủ.', timeComplexity: 'O(2^N) với cây lệch!', spaceComplexity: 'O(2^N)', bottleneckOrWin: 'Thảm họa bộ nhớ nếu cây lệch thẳng đứng 1,000 nút!' },
      { stage: 'Bước 2 — Preorder + `#` Marker + Cursor Index (Optimal)', approach: 'Ghi `val` rồi đệ quy trái/phải; gặp `null` ghi `#`. Khi đọc, dùng 1 con trỏ `idx++` đi tuần tự đúng 1 lượt.', timeComplexity: 'O(N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Tuyến tính O(N) ngay cả với cây lệch 100%, không dùng `.shift()` O(N²)!', isOptimal: true },
    ],
    starterCode: `function serialize(root) {\n  // Preorder DFS ghi giá trị hoặc '#'\n  \n}\n\nfunction deserialize(data) {\n  // Đọc bằng con trỏ index tăng dần\n  \n}`,
    referenceSolution: `function serialize(root) {
  const out = [];
  const dfs = (node) => {
    if (!node) {
      out.push('#');
      return;
    }
    out.push(String(node.val));
    dfs(node.left);
    dfs(node.right);
  };
  dfs(root);
  return out.join(',');
}

function deserialize(data) {
  const tokens = data.split(',');
  let idx = 0;

  const build = () => {
    const token = tokens[idx++];
    if (token === '#') return null;

    return {
      val: Number(token),
      left: build(),
      right: build(),
    };
  };

  return build();
}`,
    xrayAnnotations: [
      {
        id: 'sdt-1',
        startLine: 2,
        endLine: 13,
        title: 'Preorder Encoding kèm Sentinel `#` (Biểu diễn 1-1 Không Mất Topo)',
        badge: 'Preorder + `#`',
        color: 'cyan',
        mustUnderstand: 'Tại sao Preorder KHÔNG có `#` thì không dựng lại được cây, còn CÓ `#` lại dựng được duy nhất 1 cây? Vì `#` đóng vai trò **dấu đóng nhánh (leaf terminator)**: nó báo chính xác lúc nào cây con trái kết thúc để chuyển sang đọc cây con phải!',
        dryRunTrace: 'Cây `1 -> (left: 2, right: null)` ra `"1,2,#,#,#"`; cây `1 -> (left: null, right: 2)` ra `"1,#,2,#,#"` — khác biệt hoàn toàn!',
        whatIsUsed: 'Mảng `out` tích lũy token rồi `out.join(",")` một lần (tránh nối chuỗi `str +=` O(N²)).',
        methodApplied: 'Lossless Tree Wire Format.',
        whyHere: 'Ghi đủ 2 dấu `#` ở lá giúp bộ giải mã không cần lưu thêm chiều sâu hay ngoặc.',
        pitfall: 'Nối chuỗi `res += node.val + ","` bên trong đệ quy tạo rất nhiều chuỗi trung gian.',
        localComplexity: 'O(N) time & space',
      },
      {
        id: 'sdt-2',
        startLine: 16,
        endLine: 32,
        title: 'Stateful Cursor `idx++` Giải mã Đệ quy trong Đúng 1 Lượt O(N)',
        badge: 'Cursor Parser',
        color: 'emerald',
        mustUnderstand: 'Con trỏ `idx` nằm ở closure bên ngoài `build()`: mỗi lời gọi `build()` tiêu thụ **đúng 1 token**. Nếu là `#` thì trả `null`; nếu là số thì tạo nút rồi gọi `build()` cho `left` (tự động ăn trọn toàn bộ nhánh trái và dừng ngay sau `#` cuối cùng của nhánh trái!) rồi `build()` cho `right`!',
        dryRunTrace: '`"1,2,#,#,3,#,#"`: `build()` ăn `1` -> `left=build()` ăn `2,#,#` -> `idx` vừa vặn đứng đúng chữ `3` cho `right=build()`!',
        whatIsUsed: '`const token = tokens[idx++];` thay vì `tokens.shift()`.',
        methodApplied: 'Recursive Descent LL(1) Parser.',
        whyHere: 'Đây thực chất là một **Recursive Descent Parser** chuẩn chỉnh trong thiết kế trình biên dịch!',
        pitfall: 'Dùng `tokens.shift()` biến bước deserialize thành O(N²) trên cây lớn!',
        localComplexity: 'O(N)',
      },
    ],
    realWorldMappings: [
      { system: 'gRPC / Protobuf / React Flight (RSC)', whereUsed: 'Tree Wire Serialization', detail: 'Chuyển đổi cây component/AST sang luồng tuần tự truyền qua mạng rồi hydrate lại phía client.' },
    ],
    followUps: [
      { question: 'Nếu cây rất sâu (100,000 nút lệch 1 bên) sợ Stack Overflow?', direction: 'Chuyển sang **BFS Level-Order Serialization** dùng vòng lặp + Queue (không đệ quy call-stack).' },
    ],
    testCases: [
      { id: 'sdt-t1', name: 'Round-trip cây chuẩn', inputLabel: '[1,2,3,null,null,4,5]', expectedLabel: 'Khôi phục khớp 100%', verifyScript: `const orig={val:1,left:{val:2,left:null,right:null},right:{val:3,left:{val:4,left:null,right:null},right:{val:5,left:null,right:null}}}; const s=serialize(orig); const d=deserialize(s); return { pass: JSON.stringify(d)===JSON.stringify(orig), actual: JSON.stringify(d), expected: JSON.stringify(orig) };` },
      { id: 'sdt-t2', name: 'Cây rỗng & cây số âm lệch phải', inputLabel: 'null và [-1, null, -5]', expectedLabel: 'Khớp 100%', hidden: true, verifyScript: `const d1=deserialize(serialize(null)); const skew={val:-1,left:null,right:{val:-5,left:null,right:null}}; const d2=deserialize(serialize(skew)); return { pass: d1===null && JSON.stringify(d2)===JSON.stringify(skew), actual: JSON.stringify([d1,d2]), expected: 'null + skewed tree' };` },
    ],
  },
  {
    id: 'number-of-islands',
    number: 25,
    track: 'dsa',
    topic: 'Graphs & Grid',
    title: 'Number of Islands (2D Flood Fill)',
    subtitle: 'Đếm số thành phần liên thông trên lưới 2D bằng DFS Flood Fill',
    difficulty: 'Medium',
    companies: ['Amazon', 'Meta', 'Google', 'Microsoft'],
    primaryPattern: '2D Grid Graph + Connected Components (DFS Flood Fill)',
    techniques: ['4-Directional DFS', 'In-Place Visited Marking', 'Boundary Guard'],
    timeComplexity: 'O(R × C)',
    spaceComplexity: 'O(R × C) worst recursion',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho lưới 2D `grid` gồm ký tự `"1"` (đất liền) và `"0"` (nước). Một hòn đảo được tạo bởi các ô `"1"` kết nối với nhau theo 4 hướng (trên, dưới, trái, phải). Hãy đếm tổng số hòn đảo.',
    realContext:
      'Thuật toán Connected Components / Flood Fill được dùng trong công cụ Paint Bucket (Photoshop/Figma), phân vùng đối tượng ảnh (Image Segmentation), và cụm máy chủ liên thông trong mạng.',
    constraints: ['1 <= R, C <= 300', 'Không tính kết nối chéo'],
    examples: [
      { input: '[["1","1","0"],["1","1","0"],["0","0","1"]]', output: '2', explanation: 'Góc trên trái là đảo 1, góc dưới phải là đảo 2.' },
    ],
    signals: [
      { trigger: 'Lưới 2D cần đếm số vùng liền kề / tô màu vùng liên thông', meaning: 'Mỗi ô `(r, c)` là 1 đỉnh đồ thị nối với 4 ô láng giềng.', leadsTo: 'Duyệt mọi ô -> gặp `"1"` tăng `islands++` và chạy DFS/BFS đánh chìm toàn bộ đảo đó thành `"0"`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng mảng `visited[R][C]` riêng', approach: 'Không sửa input gốc, lưu trạng thái đã thăm ở ma trận phụ.', timeComplexity: 'O(R × C)', spaceComplexity: 'O(R × C)', bottleneckOrWin: 'Rất tốt nếu đề cấm sửa mảng gốc (pure function).' },
      { stage: 'Bước 2 — Clone nhẹ hoặc In-Place Sink DFS (Optimal)', approach: 'Khi gặp ô đất `"1"`, cộng 1 đảo rồi dùng DFS đánh dấu toàn bộ ô liên thông là đã thăm để không đếm lại.', timeComplexity: 'O(R × C)', spaceComplexity: 'O(R × C) call stack', bottleneckOrWin: 'Mỗi ô chỉ bị thăm đúng 1 lần -> tuyến tính hoàn hảo theo diện tích lưới!', isOptimal: true },
    ],
    starterCode: `function numIslands(grid) {\n  // Đếm số vùng '1' liên thông theo 4 hướng\n  \n}`,
    referenceSolution: `function numIslands(grid) {
  if (!grid.length) return 0;
  const rows = grid.length;
  const cols = grid[0].length;
  const board = grid.map((row) => [...row]);
  let islands = 0;

  const sink = (r, c) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols || board[r][c] !== '1') {
      return;
    }
    board[r][c] = '0';
    sink(r + 1, c);
    sink(r - 1, c);
    sink(r, c + 1);
    sink(r, c - 1);
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (board[r][c] === '1') {
        islands++;
        sink(r, c);
      }
    }
  }

  return islands;
}`,
    xrayAnnotations: [
      {
        id: 'noi-1',
        startLine: 5,
        endLine: 5,
        title: 'Bảo vệ Dữ liệu Đầu vào (`board = grid.map(r => [...r])`)',
        badge: 'Immutability Practice',
        color: 'cyan',
        mustUnderstand: 'Trong phỏng vấn Big Tech, hãy chủ động hỏi interviewer: *"Tôi có được phép ghi đè (mutate) mảng `grid` gốc không?"*. Việc tạo bản sao nông theo hàng hoặc dùng ma trận `visited` đảm bảo hàm không gây tác dụng phụ (side-effect) bất ngờ cho caller!',
        dryRunTrace: 'Sao chép mảng 2D trước khi "đánh chìm" (`"1" -> "0"`).',
        whatIsUsed: '`grid.map((row) => [...row])`.',
        methodApplied: 'Defensive Copying.',
        whyHere: 'An toàn khi cùng một dữ liệu test được dùng lại nhiều lần.',
        pitfall: 'Chỉ viết `[...grid]` là shallow copy tầng 1 — các hàng bên trong vẫn trỏ chung mảng gốc!',
        localComplexity: 'O(R × C)',
      },
      {
        id: 'noi-2',
        startLine: 8,
        endLine: 17,
        title: 'DFS Flood Fill: Đánh dấu `"0"` TRƯỚC khi Đệ quy 4 Hướng',
        badge: 'Flood Fill Guard',
        color: 'amber',
        mustUnderstand: 'BẮT BUỘC đặt `board[r][c] = "0"` **TRƯỚC** khi gọi đệ quy 4 hướng! Nếu không, ô `(r, c)` gọi `(r+1, c)` rồi `(r+1, c)` lại gọi ngược về `(r, c)` -> **Infinite Recursion / Stack Overflow**!',
        dryRunTrace: 'Gặp `(0,0)="1"` -> đặt thành `"0"` -> loang sang `(1,0)`, `(0,1)` -> đánh chìm trọn vẹn đảo #1.',
        whatIsUsed: 'Kiểm tra biên 4 chiều + `board[r][c] !== "1"` rồi gọi 4 hướng.',
        methodApplied: 'DFS Connected-Component Exploration.',
        whyHere: 'Mỗi ô `"1"` bị biến thành `"0"` đúng 1 lần nên tổng số lời gọi đệ quy tối đa là `4 × R × C = O(R × C)`.',
        pitfall: 'Quên điều kiện biên `r >= rows || c >= cols` hoặc so sánh số `1` thay vì chuỗi `"1"`!',
        localComplexity: 'O(R × C) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'Figma / Image Processing / GIS', whereUsed: 'Connected-Component Labeling', detail: 'Tách từng vùng màu hoặc đối tượng độc lập trên ảnh raster.' },
    ],
    followUps: [
      { question: 'Nếu lưới cực lớn 10,000 × 10,000 toàn `"1"`, DFS đệ quy sẽ bị Stack Overflow! Sửa sao?', direction: 'Đổi DFS đệ quy sang **Iterative BFS Queue** (và đánh dấu đã thăm NGAY KHI PUSH vào queue để tránh push trùng cùng một ô hàng nghìn lần!).' },
    ],
    testCases: [
      { id: 'noi-t1', name: 'Hai hòn đảo tách biệt', inputLabel: '3x3 grid with 2 islands', expectedLabel: '2', verifyScript: `const a = numIslands([["1","1","0"],["1","1","0"],["0","0","1"]]); return { pass: a===2, actual: String(a), expected: '2' };` },
      { id: 'noi-t2', name: 'Toàn nước', inputLabel: '[["0","0"],["0","0"]]', expectedLabel: '0', verifyScript: `const a = numIslands([["0","0"],["0","0"]]); return { pass: a===0, actual: String(a), expected: '0' };` },
      { id: 'noi-t3', name: 'Đảo chữ U nối vòng', inputLabel: '3x3 U-shape', expectedLabel: '1', hidden: true, verifyScript: `const a = numIslands([["1","0","1"],["1","0","1"],["1","1","1"]]); return { pass: a===1, actual: String(a), expected: '1' };` },
    ],
  },
  {
    id: 'shortest-path-binary-matrix',
    number: 26,
    track: 'dsa',
    topic: 'Graphs & Grid',
    title: 'Shortest Path in Binary Matrix',
    subtitle: 'Tìm đường đi ngắn nhất trên đồ thị không trọng số bằng BFS 8 hướng',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'Uber', 'Amazon'],
    primaryPattern: 'Unweighted Graph Shortest Path (BFS + Mark-on-Enqueue)',
    techniques: ['BFS Shortest Path Guarantee', '8-Direction Vector Table', 'Mark Visited on Enqueue'],
    timeComplexity: 'O(N²)',
    spaceComplexity: 'O(N²)',
    estimatedMinutes: 25,
    interviewFrequency: 'Rất cao',
    description:
      'Cho ma trận vuông `n × n` gồm `0` (đi được) và `1` (vật cản). Tìm **độ dài đường đi ngắn nhất** (tính theo số ô đi qua) từ góc trên trái `(0, 0)` tới góc dưới phải `(n-1, n-1)`, được đi theo **8 hướng** (cả đường chéo). Trả về `-1` nếu không có đường.',
    realContext:
      'BFS là định lý vàng cho mọi bài toán **Shortest Path trên đồ thị không trọng số** (bản đồ game, định tuyến mạng theo số hop ít nhất, khoảng cách biến đổi Word Ladder).',
    constraints: ['1 <= n <= 100', 'Không dùng DFS (DFS phải duyệt hết mọi đường mới biết đường nào ngắn nhất -> O(8^(N²))!)'],
    examples: [
      { input: 'grid = [[0,0,0],[1,1,0],[1,1,0]]', output: '4', explanation: '(0,0) -> (0,1) -> (1,2) -> (2,2) gồm 4 ô.' },
    ],
    signals: [
      { trigger: '"đường đi NGẮN NHẤT" trên lưới / đồ thị **mọi bước cùng chi phí = 1**', meaning: 'BFS loang như sóng nước từng vòng khoảng cách 1, 2, 3... -> **lần đầu tiên chạm đích CHẮC CHẮN là đường ngắn nhất**!', leadsTo: 'BFS Queue + Đánh dấu `visited` NGAY KHI ENQUEUE' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Dùng DFS Backtracking (SAI CHIẾN LƯỢC!)', approach: 'Thử mọi đường rồi lấy min.', timeComplexity: 'O(8^(N²)) hàm mũ', spaceComplexity: 'O(N²)', bottleneckOrWin: 'Bùng nổ tổ hợp ngay ở lưới 10×10!' },
      { stage: 'Bước 2 — BFS 8 Hướng + Mark-on-Enqueue (Optimal)', approach: 'Đẩy `(0,0,1)` vào queue và đánh dấu đã thăm ngay lập tức. Loang 8 hướng, chạm `(n-1,n-1)` trả luôn độ dài.', timeComplexity: 'O(N²)', spaceComplexity: 'O(N²)', bottleneckOrWin: 'Mỗi ô vào queue tối đa ĐÚNG 1 LẦN!', isOptimal: true },
    ],
    starterCode: `function shortestPathBinaryMatrix(grid) {\n  // Dùng BFS 8 hướng + đánh dấu visited NGAY KHI PUSH vào queue\n  \n}`,
    referenceSolution: `function shortestPathBinaryMatrix(grid) {
  const n = grid.length;
  if (grid[0][0] === 1 || grid[n - 1][n - 1] === 1) return -1;

  const dirs = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1],
  ];

  const visited = Array.from({ length: n }, () => new Uint8Array(n));
  visited[0][0] = 1;
  const queue = [[0, 0, 1]];
  let head = 0;

  while (head < queue.length) {
    const [r, c, dist] = queue[head++];
    if (r === n - 1 && c === n - 1) return dist;

    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (
        nr >= 0 && nr < n &&
        nc >= 0 && nc < n &&
        grid[nr][nc] === 0 &&
        !visited[nr][nc]
      ) {
        visited[nr][nc] = 1;
        queue.push([nr, nc, dist + 1]);
      }
    }
  }

  return -1;
}`,
    xrayAnnotations: [
      {
        id: 'spbm-1',
        startLine: 2,
        endLine: 9,
        title: 'Fail-Fast Điểm Đầu/Cuối & Bảng Vector 8 Hướng',
        badge: 'Direction Table',
        color: 'cyan',
        mustUnderstand: 'Kiểm tra ngay `grid[0][0] === 1 || grid[n-1][n-1] === 1` -> trả `-1` tức thì. Dùng mảng `dirs` 8 cặp `[dr, dc]` giúp code sạch gấp 8 lần so với viết 8 câu `if` thủ công.',
        dryRunTrace: 'Lưới `[[0]]` (1×1): không bị chặn -> `queue = [[0,0,1]]` -> chạm đích ngay trả `1`!',
        whatIsUsed: 'Bảng hằng `dirs` và `Uint8Array` cho ma trận `visited` siêu tiết kiệm RAM.',
        methodApplied: 'Table-Driven Neighbor Enumeration.',
        whyHere: 'Dễ đọc, không bao giờ gõ sót 1 trong 8 hướng.',
        pitfall: 'Quên kiểm tra trường hợp `n === 1` với `grid = [[0]]` (phải trả về `1`, không phải `0` hoặc `-1`)!',
        localComplexity: 'O(1)',
      },
      {
        id: 'spbm-2',
        startLine: 29,
        endLine: 30,
        title: 'Quy tắc Sống còn của BFS: Mark Visited NGAY KHI PUSH (Không đợi Pop!)',
        badge: 'Mark-on-Enqueue',
        color: 'rose',
        mustUnderstand: 'Đây là bẫy TLE #1 của BFS trên lưới 2D! Nếu bạn đợi lúc **pop** ra khỏi queue mới đánh dấu `visited[r][c] = 1`, thì trước khi ô `(nr, nc)` kịp được pop, tới 8 ô hàng xóm khác sẽ đồng loạt push bản sao của nó vào queue -> **số phần tử queue phình theo cấp số nhân và TLE!** Đánh dấu `visited[nr][nc] = 1` NGAY trước `queue.push` đảm bảo mỗi ô vào queue tối đa 1 lần duy nhất!',
        dryRunTrace: 'Ô `(1,1)` bị nhìn thấy từ `(0,0)` -> đánh dấu `visited[1][1]=1` ngay -> `(0,1)` và `(1,0)` sẽ không push trùng `(1,1)` nữa.',
        whatIsUsed: '`visited[nr][nc] = 1; queue.push([nr, nc, dist + 1]);`.',
        methodApplied: 'BFS Duplicate Enqueue Prevention.',
        whyHere: 'Giữ chặt độ phức tạp O(N²) thay vì bùng nổ bộ nhớ.',
        pitfall: 'Đặt `visited[r][c] = 1` ngay sau dòng `queue[head++]` (lúc pop) là nguyên nhân TLE kinh điển nhất của ứng viên!',
        localComplexity: 'O(N²) tổng thể',
      },
    ],
    realWorldMappings: [
      { system: 'Robot Pathfinding / Google Maps Grid', whereUsed: 'BFS & A* Foundation', detail: 'Nếu thêm trọng số địa hình -> nâng cấp BFS lên Dijkstra (Min-Heap); nếu biết tọa độ đích -> nâng cấp lên A* với heuristic Euclidean.' },
    ],
    followUps: [
      { question: 'Nếu mỗi ô có chi phí đi qua khác nhau (ví dụ đường bùn tốn 5, đường nhựa tốn 1)?', direction: 'BFS không còn đúng -> đổi Queue thường thành **Min-Heap (Dijkstra’s Algorithm)** sắp theo tổng chi phí!' },
    ],
    testCases: [
      { id: 'spbm-t1', name: 'Đường đi chéo 3x3', inputLabel: '[[0,0,0],[1,1,0],[1,1,0]]', expectedLabel: '4', verifyScript: `const a = shortestPathBinaryMatrix([[0,0,0],[1,1,0],[1,1,0]]); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'spbm-t2', name: 'Bị chặn đầu hoặc cuối', inputLabel: '[[1,0],[0,0]]', expectedLabel: '-1', verifyScript: `const a = shortestPathBinaryMatrix([[1,0],[0,0]]); return { pass: a===-1, actual: String(a), expected: '-1' };` },
      { id: 'spbm-t3', name: 'Biên 1x1', inputLabel: '[[0]]', expectedLabel: '1', hidden: true, verifyScript: `const a = shortestPathBinaryMatrix([[0]]); return { pass: a===1, actual: String(a), expected: '1' };` },
    ],
  },
  {
    id: 'merge-intervals',
    number: 27,
    track: 'dsa',
    topic: 'Intervals & Greedy',
    title: 'Merge Intervals',
    subtitle: 'Gộp các khoảng thời gian giao nhau bằng Sort theo Start + Greedy Merge',
    difficulty: 'Medium',
    companies: ['Meta', 'Google', 'Uber', 'Salesforce'],
    primaryPattern: 'Interval Sorting + Greedy Overlap Merging',
    techniques: ['Sort by Start Time', 'Non-Mutating Copy', 'Extend End with `Math.max`'],
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 15,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng các khoảng thời gian `intervals = [[start, end], ...]`. Hãy gộp tất cả các khoảng **chồng lấn (overlapping)** hoặc chạm biên nhau thành các khoảng rời rạc không giao nhau.',
    realContext:
      'Xuất hiện trực tiếp trong hệ thống đặt lịch (Google Calendar Availability), tối ưu hóa dải bộ nhớ/đĩa cứng (Memory Extent Coalescing), và gộp khung thời gian SLA downtime.',
    constraints: ['1 <= intervals.length <= 10^4', 'Chạm biên `[1,4]` và `[4,5]` ĐƯỢC coi là chồng lấn -> `[1,5]`'],
    examples: [
      { input: '[[1,3],[2,6],[8,10],[15,18]]', output: '[[1,6],[8,10],[15,18]]', explanation: '[1,3] và [2,6] giao nhau nên gộp thành [1,6].' },
    ],
    signals: [
      { trigger: 'Bài toán trên danh sách các khoảng `[start, end]` (lịch họp, dải thời gian)', meaning: 'Khi sắp xếp tăng dần theo `start`, mọi khoảng có thể giao nhau CHẮC CHẮN nằm ngay kế tiếp nhau!', leadsTo: 'Sort theo `start` rồi quét tuyến tính so `currStart <= lastEnd`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — So sánh mọi cặp khoảng', approach: 'Xây đồ thị giao nhau rồi tìm thành phần liên thông.', timeComplexity: 'O(N²)', spaceComplexity: 'O(N²)', bottleneckOrWin: 'Quá phức tạp và chậm.' },
      { stage: 'Bước 2 — Sort theo `start` + Greedy Linear Merge (Optimal)', approach: 'Sắp tăng theo `start`. Nếu `start <= last[1]`, mở rộng `last[1] = Math.max(last[1], end)`; ngược lại thêm khoảng mới.', timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Mẫu nền tảng cho toàn bộ họ bài Intervals (Insert Interval, Meeting Rooms II)!', isOptimal: true },
    ],
    starterCode: `function mergeIntervals(intervals) {\n  // Sort theo điểm bắt đầu rồi gộp các khoảng chồng lấn\n  \n}`,
    referenceSolution: `function mergeIntervals(intervals) {
  if (intervals.length <= 1) return intervals.map((x) => [...x]);

  const sorted = intervals
    .map(([s, e]) => [s, e])
    .sort((a, b) => a[0] - b[0]);

  const merged = [sorted[0]];

  for (let i = 1; i < sorted.length; i++) {
    const [start, end] = sorted[i];
    const last = merged[merged.length - 1];

    if (start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  return merged;
}`,
    xrayAnnotations: [
      {
        id: 'mi-1',
        startLine: 4,
        endLine: 8,
        title: 'Sắp xếp Tăng dần theo `start` (`a[0] - b[0]`)',
        badge: 'Sort by Start',
        color: 'cyan',
        mustUnderstand: 'Sau khi sắp xếp theo `start`, ta luôn chắc chắn `start >= last[0]`. Vì vậy điều kiện duy nhất để kiểm tra giao nhau được rút gọn thành đúng 1 phép so sánh: **`start <= last[1]`**!',
        dryRunTrace: '`[[2,6],[1,3]]` -> sort thành `[[1,3],[2,6]]`, khởi tạo `merged = [[1,3]]`.',
        whatIsUsed: 'Copy không mutate input + `.sort((a, b) => a[0] - b[0])`.',
        methodApplied: 'Sweep-Line Ordering.',
        whyHere: 'Biến bài toán giao cắt 2 chiều thành duyệt tuyến tính 1 chiều.',
        pitfall: 'Quên sao chép `[s, e]` rồi ghi đè `last[1] = ...` sẽ làm thay đổi dữ liệu gốc của người gọi.',
        localComplexity: 'O(N log N)',
      },
      {
        id: 'mi-2',
        startLine: 14,
        endLine: 18,
        title: 'Bẫy Khoảng Lồng nhau: BẮT BUỘC `Math.max(last[1], end)`!',
        badge: 'Containment Trap',
        color: 'amber',
        mustUnderstand: 'Đừng gán thẳng `last[1] = end`! Hãy xét trường hợp **`[1, 10]` và `[2, 5]`**: khoảng sau nằm lọt thỏm bên trong khoảng trước! Nếu gán `last[1] = 5`, bạn vừa làm co ngắn khoảng `[1, 10]` thành `[1, 5]` sai hoàn toàn!',
        dryRunTrace: '`[1,10]` gặp `[2,5]`: `2 <= 10` -> `last[1] = Math.max(10, 5) = 10` -> giữ nguyên `[1,10]`!',
        whatIsUsed: '`last[1] = Math.max(last[1], end);`.',
        methodApplied: 'Greedy Interval Envelope Extension.',
        whyHere: 'Xử lý chuẩn cả giao cắt một phần lẫn bao hàm hoàn toàn.',
        pitfall: 'Gán thẳng `last[1] = end` fail ngay test `[[1,4],[2,3]]`!',
        localComplexity: 'O(N) quét sau sort',
      },
    ],
    realWorldMappings: [
      { system: 'Google Calendar / Booking Systems', whereUsed: 'Busy-Slot Consolidation', detail: 'Gộp các khung giờ bận chồng chéo của nhiều thành viên để tìm khe trống chung.' },
    ],
    followUps: [
      { question: 'Làm sao tìm số phòng họp tối thiểu cần dùng cùng lúc (Meeting Rooms II)?', direction: 'Sort theo `start` + dùng **Min-Heap** lưu thời gian kết thúc `end` của các phòng đang dùng (hoặc tách mảng `starts` và `ends` rồi dùng 2 con trỏ Sweep-Line)!' },
    ],
    testCases: [
      { id: 'mi-t1', name: 'Gộp chuẩn', inputLabel: '[[1,3],[2,6],[8,10],[15,18]]', expectedLabel: '[[1,6],[8,10],[15,18]]', verifyScript: `const a = mergeIntervals([[1,3],[2,6],[8,10],[15,18]]); return { pass: JSON.stringify(a)==='[[1,6],[8,10],[15,18]]', actual: JSON.stringify(a), expected: '[[1,6],[8,10],[15,18]]' };` },
      { id: 'mi-t2', name: 'Bẫy khoảng lồng nhau & chưa sắp xếp', inputLabel: '[[1,10],[2,5],[10,12]]', expectedLabel: '[[1,12]]', verifyScript: `const a = mergeIntervals([[1,10],[2,5],[10,12]]); return { pass: JSON.stringify(a)==='[[1,12]]', actual: JSON.stringify(a), expected: '[[1,12]]' };` },
    ],
  },
  {
    id: 'combination-sum-backtracking',
    number: 28,
    track: 'dsa',
    topic: 'Backtracking',
    title: 'Combination Sum (Backtracking + Pruning)',
    subtitle: 'Sinh tổ hợp không trùng lặp bằng Cây quyết định Backtracking & Cắt nhánh sớm',
    difficulty: 'Medium',
    companies: ['Airbnb', 'Meta', 'Google', 'Amazon'],
    primaryPattern: 'Backtracking Decision Tree + Start-Index Deduplication + Sort Pruning',
    techniques: ['Choose / Explore / Unchoose', 'Monotonic `startIdx` (No Permutations)', 'Sort + Early Break Pruning'],
    timeComplexity: 'O(N^(T/M))',
    spaceComplexity: 'O(T/M) recursion',
    estimatedMinutes: 25,
    interviewFrequency: 'Cao',
    description:
      'Cho mảng các số nguyên dương phân biệt `candidates` và số mục tiêu `target`. Tìm **tất cả các tổ hợp duy nhất** (mỗi số được dùng lại **vô số lần**) có tổng đúng bằng `target`. Lưu ý `[2,2,3]` và `[3,2,2]` là cùng 1 tổ hợp nên chỉ được tính 1 lần!',
    realContext:
      'Template **Choose → Explore → Unchoose + Pruning** là mẫu chung cho các bài toán tối ưu tổ hợp, tìm cấu hình thỏa ràng buộc (Constraint Satisfaction, Sudoku, Rule Engine).',
    constraints: ['1 <= candidates.length <= 30', 'Mọi số trong candidates đều dương và phân biệt'],
    examples: [
      { input: 'candidates = [2, 3, 6, 7], target = 7', output: '[[2, 2, 3], [7]]', explanation: '2+2+3 = 7 và 7 = 7.' },
    ],
    signals: [
      { trigger: '"liệt kê TẤT CẢ các tổ hợp (combinations) thỏa tổng target"', meaning: 'Yêu cầu liệt kê toàn bộ cấu hình (không chỉ đếm số lượng như DP) -> Backtracking!', leadsTo: 'Sort + DFS(startIdx, remaining, path) + Break sớm khi `candidates[i] > remaining`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Backtracking từ `i = 0` mỗi bước', approach: 'Mỗi tầng thử lại từ đầu mảng rồi dùng Set khử trùng.', timeComplexity: 'Rất chậm vì sinh ra mọi hoán vị', spaceComplexity: 'Tốn RAM', bottleneckOrWin: 'Sinh cả `[2,2,3]`, `[2,3,2]`, `[3,2,2]` lãng phí khủng khiếp.' },
      { stage: 'Bước 2 — Giữ `startIdx` Không Giảm + Sort Pruning (Optimal)', approach: 'Truyền `startIdx` xuống để chỉ chọn các phần tử từ `startIdx` trở về sau (cho phép chọn lại chính `i` nhưng không quay về trước `i`), và `break` ngay khi số vượt `remaining`!', timeComplexity: 'Cắt tỉa tối đa', spaceComplexity: 'O(T/M)', bottleneckOrWin: 'Loại bỏ 100% hoán vị trùng ngay từ trong trứng nước!', isOptimal: true },
    ],
    starterCode: `function combinationSum(candidates, target) {\n  // Sort -> Backtracking (Choose, Explore từ i, Unchoose) + Cắt nhánh sớm\n  \n}`,
    referenceSolution: `function combinationSum(candidates, target) {
  const nums = [...candidates].sort((a, b) => a - b);
  const results = [];
  const path = [];

  const backtrack = (startIdx, remaining) => {
    if (remaining === 0) {
      results.push([...path]);
      return;
    }

    for (let i = startIdx; i < nums.length; i++) {
      if (nums[i] > remaining) break;

      path.push(nums[i]);
      backtrack(i, remaining - nums[i]);
      path.pop();
    }
  };

  backtrack(0, target);
  return results;
}`,
    xrayAnnotations: [
      {
        id: 'csb-1',
        startLine: 2,
        endLine: 9,
        title: 'Sao chép Snapshot `[...path]` Khi Chạm Đích `remaining === 0`',
        badge: 'Snapshot Copy',
        color: 'rose',
        mustUnderstand: 'Tại sao BẮT BUỘC viết `results.push([...path])` thay vì `results.push(path)`? Vì mảng `path` được dùng chung và bị `path.pop()` liên tục trong lúc quay lui — nếu không copy snapshot, cuối hàm mọi phần tử trong `results` sẽ biến thành mảng rỗng `[]` hết!',
        dryRunTrace: 'Khi `path=[2,2,3]` và `remaining=0`: copy ra mảng mới `[2,2,3]` lưu vào `results`, sau đó `path` vẫn tự do pop về `[]`.',
        whatIsUsed: 'Spread copy `[...path]` và sắp xếp ban đầu `nums.sort((a,b) => a - b)`.',
        methodApplied: 'Immutable Snapshot on Leaf.',
        whyHere: 'Bẫy reference mutation kinh điển số 1 của Backtracking trong JavaScript/Python/Java!',
        pitfall: 'Viết `results.push(path)` -> kết quả trả về `[[], []]`!',
        localComplexity: 'O(length of path) khi ghi nghiệm',
      },
      {
        id: 'csb-2',
        startLine: 12,
        endLine: 18,
        title: 'Tam giác Vàng Backtracking + Chống Hoán vị (`backtrack(i, ...)`) + Pruning (`break`)',
        badge: 'Choose-Explore-Unchoose',
        color: 'cyan',
        mustUnderstand: 'Cần phân biệt rõ 3 điều ở vòng `for` này:\n1. **`if (nums[i] > remaining) break;`**: vì `nums` đã sắp tăng dần, nếu `nums[i]` đã lớn hơn `remaining` thì mọi số đứng sau còn lớn hơn nữa -> cắt cả nhánh!\n2. **Truyền `i` (KHÔNG phải `0`, cũng KHÔNG phải `i + 1`)**: cho phép chọn lại chính `nums[i]` nhiều lần, nhưng **cấm quay lại chọn số nhỏ hơn đứng trước** -> không bao giờ sinh trùng `[3, 2, 2]` sau `[2, 2, 3]`!\n3. **`path.push` → đệ quy → `path.pop`**: khôi phục trạng thái sạch trước khi thử nhánh anh em kế tiếp.',
        dryRunTrace: '`[2,3,6,7], target=7`: nhánh `2` thử `[2,2,2]` (dư 1, `2>1` break) -> pop -> thử `3` -> `[2,2,3]` (dư 0 -> GHI!).',
        whatIsUsed: 'Vòng `for (let i = startIdx; ...)` + `break` + `push/pop`.',
        methodApplied: 'Lexicographical Combination Search with Branch Pruning.',
        whyHere: 'Nếu đề cấm dùng lại phần tử (Combination Sum II), bạn chỉ đổi đúng 1 ký tự từ `backtrack(i, ...)` sang `backtrack(i + 1, ...)`!',
        pitfall: 'Truyền `0` thay vì `i` sẽ sinh trùng lặp tất cả các hoán vị.',
        localComplexity: 'Cắt giảm mạnh số nhánh khám phá',
      },
    ],
    realWorldMappings: [
      { system: 'Payment Split / Coupon Stacking Engines', whereUsed: 'Exact Combination Finder', detail: 'Tìm các tổ hợp voucher/mệnh giá hợp lệ cộng lại đúng giá trị đơn hàng.' },
    ],
    followUps: [
      { question: 'Nếu chỉ cần ĐẾM SỐ CÁCH tạo ra `target` mà không cần liệt kê từng tổ hợp?', direction: 'Chuyển ngay sang **Dynamic Programming O(N × target)** — nhanh hơn hàm mũ gấp hàng triệu lần!' },
    ],
    testCases: [
      { id: 'csb-t1', name: 'Test chuẩn', inputLabel: '[2,3,6,7], target=7', expectedLabel: '[[2,2,3],[7]]', verifyScript: `const a = combinationSum([2,3,6,7], 7); return { pass: JSON.stringify(a)==='[[2,2,3],[7]]', actual: JSON.stringify(a), expected: '[[2,2,3],[7]]' };` },
      { id: 'csb-t2', name: 'Nhiều tổ hợp tái sử dụng số', inputLabel: '[2,3,5], target=8', expectedLabel: '[[2,2,2,2],[2,3,3],[3,5]]', verifyScript: `const a = combinationSum([2,3,5], 8); return { pass: JSON.stringify(a)==='[[2,2,2,2],[2,3,3],[3,5]]', actual: JSON.stringify(a), expected: '[[2,2,2,2],[2,3,3],[3,5]]' };` },
      { id: 'csb-t3', name: 'Không có nghiệm', inputLabel: '[3,5], target=2', expectedLabel: '[]', hidden: true, verifyScript: `const a = combinationSum([3,5], 2); return { pass: JSON.stringify(a)==='[]', actual: JSON.stringify(a), expected: '[]' };` },
    ],
  },
  {
    id: 'coin-change-dp',
    number: 29,
    track: 'dsa',
    topic: 'Dynamic Programming',
    title: 'Coin Change (Bottom-Up DP)',
    subtitle: 'Đổi số đồng xu ít nhất bằng Quy hoạch động Bottom-Up (Tại sao Greedy SAI?)',
    difficulty: 'Medium',
    companies: ['Amazon', 'Google', 'Meta', 'Microsoft'],
    primaryPattern: '1D Bottom-Up Dynamic Programming (Unbounded Knapsack)',
    techniques: ['State Definition `dp[a]`', 'Transition `min(dp[a], dp[a - coin] + 1)`', 'Sentinel `amount + 1`'],
    timeComplexity: 'O(amount × |coins|)',
    spaceComplexity: 'O(amount)',
    estimatedMinutes: 20,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng các mệnh giá xu `coins` (số lượng mỗi loại không giới hạn) và tổng tiền `amount`. Tìm **số lượng đồng xu ÍT NHẤT** để đổi vừa đúng `amount` (trả `-1` nếu không thể đổi).\n\n**Bài học kinh điển**: Tại sao tham lam (chọn xu to nhất trước) lại **SAI**? Xét `coins = [1, 3, 4], amount = 6`: Tham lam chọn `4 + 1 + 1` (3 xu), trong khi tối ưu là `3 + 3` (2 xu)!',
    realContext:
      'Mẫu bài **Unbounded Knapsack / Shortest Path on State Graph** là cánh cửa chuẩn nhất để hiểu bản chất Quy hoạch động: định nghĩa trạng thái, bài toán con gối nhau, và công thức chuyển trạng thái.',
    constraints: ['1 <= coins.length <= 12', '0 <= amount <= 10^4'],
    examples: [
      { input: 'coins = [1, 2, 5], amount = 11', output: '3', explanation: '5 + 5 + 1 = 11 (3 đồng xu).' },
      { input: 'coins = [1, 3, 4], amount = 6', output: '2', explanation: '3 + 3 = 6 (chứng minh Greedy sai!).' },
    ],
    signals: [
      { trigger: '"tìm số lượng ÍT NHẤT" + "lựa chọn tham lam cục bộ không đảm bảo tối ưu toàn cục"', meaning: 'Cấu trúc con tối ưu (Optimal Substructure) + Bài toán con gối nhau (Overlapping Subproblems).', leadsTo: '1D DP `dp[a] = số xu ít nhất để tạo số tiền a`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — Greedy lấy xu to nhất (SAI!)', approach: 'Cứ lấy xu lớn nhất <= phần dư.', timeComplexity: 'O(N)', spaceComplexity: 'O(1)', bottleneckOrWin: 'Sai hoàn toàn trên mệnh giá bất kỳ như `[1, 3, 4], amount = 6`!' },
      { stage: 'Bước 2 — Đệ quy thử mọi xu không Memo', approach: 'Thử trừ từng mệnh giá rồi đệ quy.', timeComplexity: 'O(C^amount)', spaceComplexity: 'O(amount)', bottleneckOrWin: 'Tính lặp hàng tỷ lần cùng một số tiền.' },
      { stage: 'Bước 3 — Bottom-Up Tabulation DP (Optimal)', approach: 'Tính dần từ `dp[0] = 0` lên `dp[amount]`: với mỗi số tiền `a`, thử từng đồng xu `c <= a` lấy `min(dp[a], dp[a - c] + 1)`.', timeComplexity: 'O(amount × |coins|)', spaceComplexity: 'O(amount)', bottleneckOrWin: 'Không đệ quy, chạy nhanh và dễ phân tích bộ nhớ!', isOptimal: true },
    ],
    starterCode: `function coinChange(coins, amount) {\n  // Định nghĩa dp[a] = số xu ít nhất để tạo tổng a\n  \n}`,
    referenceSolution: `function coinChange(coins, amount) {
  const INF = amount + 1;
  const dp = new Array(amount + 1).fill(INF);
  dp[0] = 0;

  for (let a = 1; a <= amount; a++) {
    for (const coin of coins) {
      if (coin <= a) {
        dp[a] = Math.min(dp[a], dp[a - coin] + 1);
      }
    }
  }

  return dp[amount] > amount ? -1 : dp[amount];
}`,
    xrayAnnotations: [
      {
        id: 'cc-1',
        startLine: 2,
        endLine: 4,
        title: 'Định nghĩa Trạng thái `dp[a]`, Giá trị Vô cực `amount + 1` & Cơ sở `dp[0] = 0`',
        badge: 'DP State & Base',
        color: 'cyan',
        mustUnderstand: 'Bước 1 của MỌI bài DP là viết thành lời ý nghĩa của `dp[i]`: ở đây `dp[a]` = **số đồng xu ít nhất để tạo đúng số tiền `a`**. Ta khởi tạo tất cả bằng `amount + 1` (vì ngay cả dùng toàn xu mệnh giá 1 thì tối đa cũng chỉ tốn `amount` xu, nên `amount + 1` đóng vai trò "vô cực" an toàn không bị tràn số khi `+ 1`!), và `dp[0] = 0` (0 đồng thì cần 0 xu).',
        dryRunTrace: 'Với `amount = 6`: `dp = [0, 7, 7, 7, 7, 7, 7]`.',
        whatIsUsed: '`const INF = amount + 1; const dp = new Array(amount + 1).fill(INF); dp[0] = 0;`.',
        methodApplied: 'Bottom-Up Tabulation Initialization.',
        whyHere: 'Dùng `amount + 1` thay vì `INT_MAX` tránh lỗi integer overflow ở C++/Java khi tính `dp[a - coin] + 1`.',
        pitfall: 'Quên đặt `dp[0] = 0` hoặc khởi tạo mảng bằng `0` (khi lấy `Math.min` mọi thứ sẽ dính `0` mãi!).',
        localComplexity: 'O(amount) space',
      },
      {
        id: 'cc-2',
        startLine: 6,
        endLine: 14,
        title: 'Công thức Chuyển trạng thái: `dp[a] = min(dp[a], dp[a - coin] + 1)`',
        badge: 'DP Transition',
        color: 'emerald',
        mustUnderstand: 'Để tạo số tiền `a`, giả sử đồng xu CUỐI CÙNG ta đặt vào có mệnh giá `coin`. Khi đó số tiền còn lại trước đó là `a - coin` (đã có đáp án tối ưu `dp[a - coin]` sẵn trong bảng!). Vậy dùng đồng `coin` tốn `dp[a - coin] + 1` xu -> ta thử hết các mệnh giá và chọn cái nhỏ nhất!',
        dryRunTrace: '`coins=[1,3,4], a=6`: thử `1` -> `dp[5]+1=3`; thử `3` -> `dp[3]+1=2`; thử `4` -> `dp[2]+1=3` -> chốt `dp[6] = 2`!',
        whatIsUsed: '2 vòng lặp `a = 1..amount` và `coin of coins` + kiểm tra `dp[amount] > amount ? -1 : dp[amount]`.',
        methodApplied: 'Bellman Principle of Optimality.',
        whyHere: 'Hiểu công thức này là bạn mở khóa được cả chuỗi bài DP: Perfect Squares, Word Break, Climbing Stairs, Minimum Cost For Tickets!',
        pitfall: 'Không kiểm tra `coin <= a` sẽ truy cập chỉ số âm `dp[a - coin]` ra `undefined` -> `Math.min` biến thành `NaN`!',
        localComplexity: 'O(amount × |coins|)',
      },
    ],
    realWorldMappings: [
      { system: 'ATM Dispensing / Packet Framing', whereUsed: 'Minimum-Unit Resource Packing', detail: 'Tối ưu số lượng gói tin hoặc tờ tiền tối thiểu đáp ứng đúng tổng kích thước.' },
    ],
    followUps: [
      { question: 'Nếu đề yêu cầu ĐẾM SỐ CÁCH đổi tiền (Coin Change II) thay vì tìm số xu ít nhất, vòng lặp thay đổi thế nào?', direction: 'PHẢI ĐẢO vòng `for (const coin of coins)` RA NGOÀI vòng `for (let a = coin; a <= amount; a++)` để tránh đếm trùng các hoán vị như `1+2` và `2+1`!' },
    ],
    testCases: [
      { id: 'cc-t1', name: 'Test chuẩn', inputLabel: '[1,2,5], amount=11', expectedLabel: '3', verifyScript: `const a = coinChange([1,2,5], 11); return { pass: a===3, actual: String(a), expected: '3' };` },
      { id: 'cc-t2', name: 'Test bẫy đánh gục Greedy', inputLabel: '[1,3,4], amount=6', expectedLabel: '2', verifyScript: `const a = coinChange([1,3,4], 6); return { pass: a===2, actual: String(a), expected: '2' };` },
      { id: 'cc-t3', name: 'Không đổi được & amount = 0', inputLabel: '[2], 3 và [1], 0', expectedLabel: '-1 và 0', hidden: true, verifyScript: `const a1 = coinChange([2], 3); const a2 = coinChange([1], 0); return { pass: a1===-1 && a2===0, actual: JSON.stringify([a1,a2]), expected: '[-1,0]' };` },
    ],
  },
  {
    id: 'longest-increasing-subsequence',
    number: 30,
    track: 'dsa',
    topic: 'Dynamic Programming',
    title: 'Longest Increasing Subsequence (O(N log N))',
    subtitle: 'Dãy con tăng dài nhất bằng Patience Sorting + Binary Search O(N log N)',
    difficulty: 'Medium',
    companies: ['Google', 'Meta', 'Microsoft', 'TikTok'],
    primaryPattern: 'Greedy Tails Array + Binary Search (Patience Sorting O(N log N))',
    techniques: ['Smallest Tail Invariant', 'Lower-Bound Binary Search', 'O(N²) DP -> O(N log N) Upgrade'],
    timeComplexity: 'O(N log N)',
    spaceComplexity: 'O(N)',
    estimatedMinutes: 30,
    interviewFrequency: 'Rất cao',
    description:
      'Cho mảng số nguyên `nums`, trả về độ dài của **dãy con tăng nghiêm ngặt dài nhất** (subsequence — có thể bỏ qua phần tử ở giữa nhưng phải giữ thứ tự gốc).\n\n**Mục tiêu Big Tech**: Giải DP O(N²) chỉ là mức cơ bản; hãy tối ưu lên **O(N log N)** bằng mảng `tails` + Binary Search và hiểu rõ bản chất của mảng `tails`!',
    realContext:
      'Thuật toán LIS (Patience Sorting) là lõi của **Patience Diff** trong Git (so sánh phiên bản code đẹp hơn Myers Diff trên file mã nguồn có nhiều khối lặp)!',
    constraints: ['1 <= nums.length <= 2500 (hoặc 10^5 trong vòng phỏng vấn tối ưu)', 'Tăng NGHIÊM NGẶT (`a < b`)'],
    examples: [
      { input: 'nums = [10, 9, 2, 5, 3, 7, 101, 18]', output: '4', explanation: 'Dãy tăng dài nhất là [2, 3, 7, 101] hoặc [2, 3, 7, 18], độ dài 4.' },
    ],
    signals: [
      { trigger: 'DP O(N²) tìm dãy con tăng dài nhất nhưng muốn hạ xuống O(N log N)', meaning: 'Trong tất cả các dãy tăng có CÙNG độ dài `L`, ta chỉ quan tâm dãy nào có **phần tử kết thúc NHỎ NHẤT** (`tails[L-1]`), vì đuôi càng nhỏ càng dễ nối thêm số mới về sau!', leadsTo: 'Mảng `tails` luôn tăng dần -> dùng Binary Search tìm vị trí thay thế đầu tiên `>= num`' },
    ],
    thinkingProgression: [
      { stage: 'Bước 1 — DP O(N²)', approach: '`dp[i] = 1 + max(dp[j])` với mọi `j < i` mà `nums[j] < nums[i]`.', timeComplexity: 'O(N²)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Dễ viết nhưng chậm khi N = 100,000.' },
      { stage: 'Bước 2 — Patience Sorting (`tails` + Binary Search) (Optimal)', approach: 'Duy trì `tails[k]` = phần tử kết thúc NHỎ NHẤT của một dãy tăng độ dài `k + 1`. Với mỗi `num`, dùng Binary Search thay thế phần tử đầu tiên `>= num` trong `tails` (hoặc push nếu `num` lớn hơn tất cả).', timeComplexity: 'O(N log N)', spaceComplexity: 'O(N)', bottleneckOrWin: 'Giảm từ O(N²) xuống O(N log N) cực gọn chỉ 15 dòng code!', isOptimal: true },
    ],
    starterCode: `function lengthOfLIS(nums) {\n  // Dùng mảng tails + Binary Search đạt O(N log N)\n  \n}`,
    referenceSolution: `function lengthOfLIS(nums) {
  const tails = [];

  for (const num of nums) {
    let left = 0;
    let right = tails.length;

    while (left < right) {
      const mid = left + ((right - left) >> 1);
      if (tails[mid] < num) {
        left = mid + 1;
      } else {
        right = mid;
      }
    }

    tails[left] = num;
  }

  return tails.length;
}`,
    xrayAnnotations: [
      {
        id: 'lis-1',
        startLine: 2,
        endLine: 15,
        title: 'Bất biến Cốt lõi của Mảng `tails` (Tại sao Nó Luôn Tăng Dần?)',
        badge: 'Smallest Tail Invariant',
        color: 'cyan',
        mustUnderstand: 'Đây là điểm 90% người học vẹt KHÔNG hiểu:\n`tails[k]` KHÔNG PHẢI là dãy con tăng thực tế! Ý nghĩa chính xác của nó là: **"Trong mọi dãy con tăng độ dài `k + 1` đã thấy tới giờ, `tails[k]` là giá trị kết thúc NHỎ NHẤT."**\nVì một dãy dài `k+1` luôn kết thúc bằng số lớn hơn dãy dài `k` nên `tails` **LUÔN TĂNG DẦN** -> đó là lý do ta ĐƯỢC PHÉP dùng Binary Search trên `tails`!',
        dryRunTrace: '`[10,9,2,5,3,7,101,18]`: `[10]` -> `[9]` -> `[2]` -> `[2,5]` -> `[2,3]` -> `[2,3,7]` -> `[2,3,7,101]` -> `[2,3,7,18]` (len = 4)!',
        whatIsUsed: 'Mảng `tails` và Lower-Bound Binary Search trên `[0, tails.length]` tìm vị trí đầu tiên `tails[pos] >= num`.',
        methodApplied: 'Patience Sorting Greedy Replacement.',
        whyHere: 'Khi thay `tails[left] = num`: nếu `left === tails.length` (tức `num` lớn hơn mọi đuôi) thì tự động mở rộng độ dài thêm 1; ngược lại nó "làm nhỏ đuôi cũ" để mở cơ hội cho các số tương lai!',
        pitfall: 'Nhầm `tails[mid] <= num` thay vì `< num` sẽ cho phép dãy không giảm (trùng lặp số `[2, 2, 2]`) thay vì tăng **nghiêm ngặt**!',
        localComplexity: 'O(log N) mỗi phần tử -> tổng O(N log N)',
      },
    ],
    realWorldMappings: [
      { system: 'Git (`git diff --patience`)', whereUsed: 'Patience Diff Algorithm', detail: 'Tìm chuỗi các dòng chung duy nhất tăng dần dài nhất giữa 2 phiên bản file để tạo diff dễ đọc cho con người.' },
    ],
    followUps: [
      { question: 'Nếu interviewer yêu cầu in ra CHÍNH XÁC dãy con tăng (không chỉ độ dài)?', direction: 'Lưu thêm mảng `tailIndices` và mảng `parent[i]` trỏ về chỉ số đứng ngay trước `i` trong dãy tăng rồi truy ngược từ `tailIndices[tails.length - 1]`!' },
    ],
    testCases: [
      { id: 'lis-t1', name: 'Test chuẩn', inputLabel: '[10,9,2,5,3,7,101,18]', expectedLabel: '4', verifyScript: `const a = lengthOfLIS([10,9,2,5,3,7,101,18]); return { pass: a===4, actual: String(a), expected: '4' };` },
      { id: 'lis-t2', name: 'Toàn số giống nhau (tăng nghiêm ngặt = 1)', inputLabel: '[7,7,7,7]', expectedLabel: '1', verifyScript: `const a = lengthOfLIS([7,7,7,7]); return { pass: a===1, actual: String(a), expected: '1' };` },
      { id: 'lis-t3', name: 'Đan xen thay thế đuôi nhiều lần', inputLabel: '[0,1,0,3,2,3]', expectedLabel: '4', hidden: true, verifyScript: `const a = lengthOfLIS([0,1,0,3,2,3]); return { pass: a===4, actual: String(a), expected: '4' };` },
    ],
  },
];
