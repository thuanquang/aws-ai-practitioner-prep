import type { VisualId } from './opswat';

export type Tone = 'ink' | 'accent' | 'good' | 'bad' | 'faint';
export type VisualBox = {
  x: number; y: number; w: number; h: number; label: string;
  sub?: string; tone?: Tone; dashed?: boolean; top?: boolean;
};
export type VisualArrow = { x1: number; y1: number; x2: number; y2: number; tone?: Tone; dashed?: boolean; label?: string };
export type VisualText = { x: number; y: number; text: string; tone?: Tone };
export type VisualStep = { caption: string; boxes: VisualBox[]; arrows?: VisualArrow[]; texts?: VisualText[] };
export type Visual = { title: string; height: number; steps: VisualStep[] };

/** Every diagram is drawn on a 640-unit-wide canvas; only the height varies. */
export const VISUAL_WIDTH = 640;

const box = (x: number, y: number, w: number, h: number, label: string, extra: Partial<VisualBox> = {}): VisualBox => ({ x, y, w, h, label, ...extra });
const arrow = (x1: number, y1: number, x2: number, y2: number, extra: Partial<VisualArrow> = {}): VisualArrow => ({ x1, y1, x2, y2, ...extra });
const text = (x: number, y: number, value: string, tone?: Tone): VisualText => ({ x, y, text: value, tone });
const faint = (b: VisualBox, extra: Partial<VisualBox> = {}): VisualBox => ({ ...b, tone: 'faint', dashed: true, ...extra });
const tone = (b: VisualBox, t: Tone, extra: Partial<VisualBox> = {}): VisualBox => ({ ...b, tone: t, ...extra });

const build = (() => {
  const heads = [text(70, 22, 'Source'), text(195, 22, 'Preprocessor'), text(332, 22, 'Compiler'), text(457, 22, 'Linker'), text(578, 22, 'Output')];
  const mainSrc = box(10, 40, 120, 56, 'main.cpp', { sub: 'calls is_protected' });
  const checkSrc = box(10, 140, 120, 56, 'check.cpp', { sub: 'defines it' });
  const tuMain = box(140, 40, 110, 56, 'main unit', { sub: '+ check.h pasted' });
  const tuCheck = box(140, 140, 110, 56, 'check unit', { sub: '+ check.h pasted' });
  const mainO = box(275, 40, 115, 56, 'main.o', { sub: 'needs is_protected' });
  const checkO = box(275, 140, 115, 56, 'check.o', { sub: 'has is_protected' });
  const linker = box(415, 40, 85, 156, 'linker');
  const out = box(522, 94, 112, 52, 'app.exe', { tone: 'good', sub: 'runs' });
  const a1 = [arrow(130, 68, 140, 68), arrow(130, 168, 140, 168)];
  const a2 = [arrow(250, 68, 275, 68), arrow(250, 168, 275, 168)];
  const a3 = [arrow(390, 68, 415, 68), arrow(390, 168, 415, 168), arrow(500, 120, 522, 120)];
  return { title: 'From source files to an executable', height: 210, steps: [
    { caption: 'Two source files. `main.cpp` calls `is_protected()`. `check.cpp` defines it. The header `check.h` only declares it, so both files can mention it.', boxes: [mainSrc, checkSrc], texts: heads },
    { caption: 'The preprocessor handles `#include` by pasting the header text into each file. Each result is a **translation unit**, compiled on its own.', boxes: [mainSrc, checkSrc, tuMain, tuCheck], arrows: a1, texts: heads },
    { caption: 'The compiler turns each unit into an **object file**. `main.o` cannot see the body of `is_protected()`, so it records "I need this symbol".', boxes: [mainSrc, checkSrc, tuMain, tuCheck, mainO, checkO], arrows: [...a1, ...a2], texts: heads },
    { caption: 'The linker joins the object files and matches every "needs" to a "has". All symbols are found, so you get `app.exe`.', boxes: [mainSrc, checkSrc, tuMain, tuCheck, mainO, checkO, linker, out], arrows: [...a1, ...a2, ...a3], texts: heads },
    { caption: 'Leave `check.cpp` out of the build. `main.cpp` still compiles, because it saw the declaration. The **linker** finds no definition and fails with "undefined reference to is_protected()".', boxes: [mainSrc, faint(checkSrc), tuMain, faint(tuCheck), mainO, faint(checkO, { sub: 'never built' }), tone(linker, 'bad'), box(522, 94, 112, 52, 'link error', { tone: 'bad', sub: 'no definition' })], arrows: [a1[0], a2[0], a3[0], arrow(500, 120, 522, 120, { tone: 'bad' })], texts: heads },
  ] } satisfies Visual;
})();

const stackHeap = (() => {
  const heads = [text(150, 22, 'Stack'), text(480, 22, 'Heap')];
  const mainF = box(40, 190, 220, 60, 'main() frame', { sub: 'int count = 3' });
  const loadF = box(40, 70, 220, 60, 'load() frame', { sub: 'int local = 7 · Item* p' });
  const item = box(380, 70, 200, 60, 'Item', { sub: 'made with new' });
  return { title: 'Stack frames and heap objects', height: 270, steps: [
    { caption: '`main()` runs. Its **stack frame** holds its local variables, here `count`. The frame exists until `main()` returns.', boxes: [mainF], texts: heads },
    { caption: '`main()` calls `load()`. A new frame is pushed with `local`. `new Item` creates an object on the **heap**, and the frame keeps its address in `p`.', boxes: [mainF, loadF, item], arrows: [arrow(260, 100, 380, 100, { label: 'p' })], texts: heads },
    { caption: '`load()` returns `&local`. Its frame is popped, so `local` no longer exists. `main()` now holds a **dangling pointer** `r`. Reading through it is undefined behavior.', boxes: [box(40, 190, 220, 60, 'main() frame', { sub: 'int* r = &local' }), faint(loadF, { label: 'load() frame, popped', sub: 'local is gone' }), item], arrows: [arrow(150, 190, 150, 130, { tone: 'bad', dashed: true, label: 'dangling' })], texts: heads },
    { caption: 'The heap `Item` survives the return, but `p` was in the popped frame. Nothing points to it, so nobody can `delete` it. That is a **leak**.', boxes: [box(40, 190, 220, 60, 'main() frame', { sub: 'int* r = &local' }), faint(loadF, { label: 'load() frame, popped', sub: 'p is gone' }), tone(item, 'bad', { sub: 'leaked: no owner' })], texts: heads },
    { caption: 'The fix: return values, or return `std::unique_ptr<Item>`. Ownership moves to `main()`, and the `Item` is freed automatically when `main()` ends.', boxes: [box(40, 190, 220, 60, 'main() frame', { tone: 'good', sub: 'unique_ptr<Item> item' }), tone(item, 'good', { sub: 'owned by main()' })], arrows: [arrow(260, 220, 380, 110, { tone: 'good', label: 'owns' })], texts: heads },
  ] } satisfies Visual;
})();

const ownership = (() => {
  const item = box(380, 60, 180, 50, 'Item');
  return { title: 'Who owns the object?', height: 230, steps: [
    { caption: '`std::unique_ptr<Item> a` is the only owner. When `a` is destroyed, the `Item` is deleted.', boxes: [box(40, 60, 150, 50, 'unique_ptr a'), item], arrows: [arrow(190, 85, 380, 85)] },
    { caption: '`auto b = std::move(a);` transfers ownership. `a` becomes null. A `unique_ptr` cannot be copied, which is how the type enforces one owner.', boxes: [faint(box(40, 60, 150, 50, 'a (now null)')), box(40, 150, 150, 50, 'unique_ptr b', { tone: 'good' }), item], arrows: [arrow(190, 175, 380, 100, { tone: 'good' })] },
    { caption: '`std::shared_ptr` keeps a **use count** in a separate control block. One owner: count 1.', boxes: [box(40, 60, 150, 50, 'shared_ptr s1'), box(380, 60, 180, 50, 'Item', { sub: 'use count 1' })], arrows: [arrow(190, 85, 380, 85)] },
    { caption: '`auto s2 = s1;` copies the pointer and raises the count to 2. The `Item` lives while the count is above 0.', boxes: [box(40, 60, 150, 50, 'shared_ptr s1'), box(40, 150, 150, 50, 'shared_ptr s2'), box(380, 60, 180, 50, 'Item', { tone: 'accent', sub: 'use count 2' })], arrows: [arrow(190, 85, 380, 85), arrow(190, 175, 380, 100)] },
    { caption: 'When both go out of scope the count drops to 0, and the last owner deletes the `Item`.', boxes: [faint(box(40, 60, 150, 50, 's1 (destroyed)')), faint(box(40, 150, 150, 50, 's2 (destroyed)')), box(380, 60, 180, 50, 'Item', { tone: 'good', sub: 'count 0: deleted' })] },
    { caption: 'A **cycle**: node A holds a `shared_ptr` to B and B holds one to A. After outside owners are gone, each count stays at 1. Neither is ever deleted: a leak.', boxes: [box(110, 90, 170, 60, 'Node A', { tone: 'bad', sub: 'next: shared_ptr' }), box(380, 90, 170, 60, 'Node B', { tone: 'bad', sub: 'prev: shared_ptr' })], arrows: [arrow(280, 105, 380, 105, { tone: 'bad' }), arrow(380, 135, 280, 135, { tone: 'bad' })] },
    { caption: 'Make the back pointer a `std::weak_ptr`. It observes without owning, so A\'s count can reach 0. A is deleted, which releases B.', boxes: [box(110, 90, 170, 60, 'Node A', { tone: 'good', sub: 'next: shared_ptr' }), box(380, 90, 170, 60, 'Node B', { tone: 'good', sub: 'prev: weak_ptr' })], arrows: [arrow(280, 105, 380, 105, { tone: 'good' }), arrow(380, 135, 280, 135, { tone: 'faint', dashed: true, label: 'weak' })] },
  ] } satisfies Visual;
})();

const copyMove = (() => {
  const a = box(40, 50, 160, 50, 'a', { sub: 'int* data' });
  const buf = box(360, 50, 220, 50, '[1, 2, 3]', { sub: 'heap buffer' });
  return { title: 'Copy, shallow copy and move', height: 230, steps: [
    { caption: 'A `Buffer` object `a` owns an array on the heap through a raw pointer `data`.', boxes: [a, buf], arrows: [arrow(200, 75, 360, 75)] },
    { caption: 'A correct **deep copy** allocates a new array and copies the values. `a` and `b` each own their own buffer.', boxes: [a, buf, box(40, 160, 160, 50, 'b = a (deep copy)', { tone: 'good' }), box(360, 160, 220, 50, '[1, 2, 3]', { tone: 'good', sub: 'new buffer' })], arrows: [arrow(200, 75, 360, 75), arrow(200, 185, 360, 185, { tone: 'good' })] },
    { caption: 'Without your own copy constructor, the compiler copies the pointer value only: a **shallow copy**. Now two objects think they own one buffer.', boxes: [a, tone(buf, 'bad', { sub: 'two owners' }), box(40, 160, 160, 50, 'b = a (shallow)', { tone: 'bad' })], arrows: [arrow(200, 75, 360, 75), arrow(200, 185, 360, 95, { tone: 'bad' })] },
    { caption: 'Both destructors run `delete[] data`. The same buffer is freed twice: a **double free**, which is undefined behavior.', boxes: [faint(a, { label: 'a destroyed' }), tone(buf, 'bad', { label: 'freed twice', sub: 'undefined behavior' }), faint(box(40, 160, 160, 50, 'b destroyed'))], arrows: [arrow(200, 75, 360, 75, { tone: 'bad' }), arrow(200, 185, 360, 95, { tone: 'bad' })] },
    { caption: 'A **move** steals the pointer instead: `b` takes `data` and `a.data` is set to `nullptr`. No allocation, one owner, and `a` is still safe to destroy.', boxes: [faint(a, { label: 'a', sub: 'data = nullptr' }), tone(buf, 'good', { sub: 'one owner' }), box(40, 160, 160, 50, 'b = std::move(a)', { tone: 'good' })], arrows: [arrow(200, 185, 360, 95, { tone: 'good' })] },
  ] } satisfies Visual;
})();

const vectorRealloc = (() => {
  const cells = (y: number, values: string[], extra: Partial<VisualBox> = {}) => values.map((v, i) => box(200 + i * 50, y, 50, 40, v, extra));
  const oldCells = cells(40, ['10', '20', '30']);
  const v3 = box(20, 40, 130, 56, 'vector v', { sub: 'size 3 · cap 3' });
  const it = box(240, 120, 70, 32, 'it');
  const heads = [text(275, 30, 'old buffer'), text(350, 182, 'new buffer')];
  return { title: 'Why push_back can invalidate iterators', height: 250, steps: [
    { caption: '`v` holds 3 elements and has **capacity** for 3. The iterator `it` points at the element `20` inside that buffer.', boxes: [v3, ...oldCells, it], arrows: [arrow(150, 60, 200, 60), arrow(275, 120, 275, 80, { label: 'it' })], texts: [heads[0]] },
    { caption: '`v.push_back(40)` needs a fourth slot. There is no room, so the vector allocates a bigger buffer, often about twice the size.', boxes: [box(20, 40, 130, 56, 'vector v', { sub: 'growing…' }), ...oldCells, it, ...cells(190, ['', '', '', '', '', ''], { tone: 'faint' })], arrows: [arrow(150, 60, 200, 60), arrow(275, 120, 275, 80)], texts: heads },
    { caption: 'It moves the old elements into the new buffer and adds `40`. The vector now uses the new buffer.', boxes: [box(20, 40, 130, 56, 'vector v', { sub: 'size 4 · cap 6' }), ...oldCells, it, ...cells(190, ['10', '20', '30', '40'], { tone: 'good' }), ...cells(190, ['', '', '', '', '', '']).slice(4).map(b => tone(b, 'faint'))], arrows: [arrow(150, 80, 200, 200), arrow(275, 120, 275, 80)], texts: heads },
    { caption: 'The old buffer is freed. `it` still holds an address inside it, so `*it` reads freed memory: undefined behavior. AddressSanitizer reports this as **heap-use-after-free**.', boxes: [box(20, 40, 130, 56, 'vector v', { sub: 'size 4 · cap 6' }), ...oldCells.map(b => faint(b)), tone({ ...it, w: 110 }, 'bad', { label: 'it (dangling)' }), ...cells(190, ['10', '20', '30', '40'], { tone: 'good' })], arrows: [arrow(150, 80, 200, 200), arrow(275, 120, 275, 80, { tone: 'bad', dashed: true })], texts: [text(275, 30, 'freed', 'bad'), heads[1]] },
    { caption: 'Fixes: take the iterator again after `push_back`, store an index instead, or call `v.reserve(n)` first so no reallocation happens.', boxes: [box(20, 40, 130, 56, 'vector v', { sub: 'size 4 · cap 6' }), ...cells(190, ['10', '20', '30', '40'], { tone: 'good' }), box(240, 120, 150, 32, 'it = v.begin() + 1', { tone: 'good' })], arrows: [arrow(150, 80, 200, 200), arrow(275, 152, 275, 190, { tone: 'good' })], texts: [heads[1]] },
  ] } satisfies Visual;
})();

const pageObjects = (() => {
  const page = box(20, 120, 120, 56, '16 KiB page');
  const view = box(200, 30, 190, 40, 'View · 128 B');
  const others = [box(200, 80, 190, 40, 'SharedPage'), box(200, 130, 190, 40, 'Physical'), box(200, 180, 190, 40, 'map node'), box(200, 230, 190, 40, 'aliases buffer')];
  const arrowsTo = (targets: VisualBox[], t?: Tone) => targets.map(b => arrow(140, 148, 200, b.y + 20, { tone: t }));
  return { title: 'Your #11152 PR: bookkeeping per page', height: 290, steps: [
    { caption: 'Before: every resident 16 KiB page got **five heap objects**. Each heap allocation also carries allocator overhead and alignment. Together: about 480 bytes per page.', boxes: [page, view, ...others, box(420, 120, 200, 56, '≈ 480 B per page', { tone: 'accent' })], arrows: arrowsTo([view, ...others]) },
    { caption: 'Per-page cost multiplies. 1 GiB holds 65,536 pages of 16 KiB. The test measured **30.9 MiB** of extra private memory per GiB mapped.', boxes: [page, view, ...others, box(420, 90, 200, 40, '65,536 pages per GiB'), box(420, 140, 200, 40, '30.9 MiB per GiB', { tone: 'bad' })], arrows: arrowsTo([view, ...others]) },
    { caption: 'For a page that is never shared, evicted, re-protected or pinned, four of the objects held only default values. After the change, only the `View` remains. The pin count and compare mark fit in its unused padding, so it stays 128 bytes.', boxes: [page, tone(view, 'good'), ...others.map(b => faint(b, { sub: undefined }))], arrows: arrowsTo([view], 'good'), texts: [text(515, 105, 'created only'), text(515, 125, 'when needed')] },
    { caption: 'When a page becomes shared, `demote` creates the `SharedPage` and `Physical` then. The cost moves from every page to the rare shared case. Result: **13.4 MiB** per GiB, 57% less.', boxes: [page, tone(view, 'good'), tone(others[0], 'accent', { label: 'SharedPage (on demote)' }), tone(others[1], 'accent', { label: 'Physical (on demote)' }), faint(others[2]), faint(others[3]), box(420, 120, 200, 56, '13.4 MiB per GiB', { tone: 'good', sub: 'was 30.9' })], arrows: [...arrowsTo([view], 'good'), ...arrowsTo([others[0], others[1]], 'accent')] },
  ] } satisfies Visual;
})();

const vtable = (() => {
  const p = box(20, 190, 130, 44, 'Base* p');
  const obj = box(190, 30, 170, 110, 'Derived object', { top: true });
  const vptr = box(205, 60, 140, 30, 'vptr (hidden)');
  const fields = box(205, 98, 140, 30, 'fields');
  const table = box(420, 30, 210, 110, 'Derived vtable', { top: true });
  const speak = box(432, 60, 186, 30, 'speak → Derived::speak');
  const dtor = box(432, 98, 186, 30, '~ → Derived::~Derived');
  const base = [p, obj, vptr, fields];
  return { title: 'How a virtual call finds the right function', height: 250, steps: [
    { caption: '`Base* p = new Derived;` The pointer type is `Base*`, but the object is a `Derived`. A class with virtual functions gives each object a hidden **vptr**.', boxes: base, arrows: [arrow(150, 205, 190, 120)] },
    { caption: 'The vptr points to the class\'s **vtable**: one table per class, listing which function to call for each virtual function.', boxes: [...base, table, speak, dtor], arrows: [arrow(150, 205, 190, 120), arrow(345, 75, 432, 75)] },
    { caption: '`p->speak()` reads the vptr, looks up the `speak` slot and calls `Derived::speak`. The choice happens at **run time**.', boxes: [...base.slice(0, 2), tone(vptr, 'accent'), fields, table, tone(speak, 'good'), dtor], arrows: [arrow(150, 205, 190, 120, { tone: 'accent' }), arrow(345, 75, 432, 75, { tone: 'good' })] },
    { caption: 'A **non-virtual** call such as `p->name()` is chosen at **compile time** from the pointer type, so it calls `Base::name()` even for a `Derived` object.', boxes: [...base, table, speak, dtor, box(420, 190, 210, 44, 'Base::name()', { tone: 'accent', sub: 'chosen at compile time' })], arrows: [arrow(150, 205, 190, 120), arrow(150, 212, 420, 212, { tone: 'accent' })] },
    { caption: 'If `Base` has no virtual destructor, `delete p` calls only `Base::~Base()`. The `Derived` part is never destroyed. This is undefined behavior; give `Base` a `virtual ~Base()`.', boxes: [...base, table, speak, faint(dtor, { label: '(no destructor slot)' }), box(420, 190, 210, 44, 'Base::~Base() only', { tone: 'bad', sub: 'Derived part skipped' })], arrows: [arrow(150, 205, 190, 120), arrow(150, 212, 420, 212, { tone: 'bad' })] },
  ] } satisfies Visual;
})();

const abiLayout = (() => {
  const row = (y: number, label: string, extra: Partial<VisualBox> = {}) => box(40, y, 200, 40, label, extra);
  const app = (extra: Partial<VisualBox> = {}) => box(400, 50, 220, 70, 'App built with v1', { sub: 'reads flags at offset 4', ...extra });
  return { title: 'Why struct layout is part of the ABI', height: 230, steps: [
    { caption: 'SDK v1 ships `struct Status { int version; int flags; }`. Each `int` is 4 bytes here, so `flags` sits at **offset** 4 and the struct is 8 bytes.', boxes: [row(40, 'version · offset 0'), row(84, 'flags · offset 4')], texts: [text(140, 26, 'SDK v1'), text(140, 145, 'sizeof(Status) = 8')] },
    { caption: 'An app compiles against v1. The compiler turns `s.flags` into "read 4 bytes at offset 4". That number is now baked into the app\'s machine code.', boxes: [row(40, 'version · offset 0'), row(84, 'flags · offset 4', { tone: 'good' }), app()], arrows: [arrow(400, 104, 240, 104, { tone: 'good' })], texts: [text(140, 26, 'SDK v1'), text(140, 145, 'sizeof(Status) = 8')] },
    { caption: 'SDK v2 inserts a new field in the middle. The source still compiles, but `flags` moves to offset 8 and the struct grows to 12 bytes.', boxes: [row(40, 'version · offset 0'), row(84, 'count · offset 4', { tone: 'accent' }), row(128, 'flags · offset 8'), app()], texts: [text(140, 26, 'SDK v2'), text(140, 189, 'sizeof(Status) = 12')] },
    { caption: 'The old app loads the new SDK library without being rebuilt. It still reads offset 4 and gets `count` instead of `flags`. If it passed an 8-byte struct, the SDK may write 12 bytes into it. Nothing warns you.', boxes: [row(40, 'version · offset 0'), row(84, 'count · offset 4', { tone: 'bad' }), row(128, 'flags · offset 8'), app({ tone: 'bad', sub: 'gets count, thinks flags' })], arrows: [arrow(400, 104, 240, 104, { tone: 'bad' })], texts: [text(140, 26, 'SDK v2'), text(140, 189, 'sizeof(Status) = 12')] },
    { caption: 'Safer: only append fields, and have the caller fill a `size` or `version` field so the SDK knows which layout it got. Or hide the struct behind an opaque handle and accessor functions.', boxes: [row(40, 'version · offset 0'), row(84, 'flags · offset 4', { tone: 'good' }), row(128, 'count · offset 8 (new)', { tone: 'accent' }), app({ tone: 'good', sub: 'still reads flags at 4' })], arrows: [arrow(400, 104, 240, 104, { tone: 'good' })], texts: [text(140, 26, 'SDK v2, appended'), text(140, 189, 'old callers keep working')] },
  ] } satisfies Visual;
})();

const dataRace = (() => {
  const heads = [box(30, 20, 170, 36, 'Thread 1', { tone: 'accent' }), box(245, 20, 150, 36, 'counter'), box(440, 20, 170, 36, 'Thread 2', { tone: 'accent' })];
  const y = [70, 115, 160, 205, 250];
  const t1 = (i: number, label: string, extra: Partial<VisualBox> = {}) => box(30, y[i], 170, 36, label, extra);
  const t2 = (i: number, label: string, extra: Partial<VisualBox> = {}) => box(440, y[i], 170, 36, label, extra);
  const c = (i: number, label: string, extra: Partial<VisualBox> = {}) => box(245, y[i], 150, 36, label, extra);
  const s1 = [t1(0, 'load: reg = 0'), c(0, '0')];
  const s2 = [...s1, t2(1, 'load: reg = 0'), c(1, '0')];
  const s3 = [...s2, t1(2, 'store reg + 1'), c(2, '1')];
  return { title: 'A data race on counter++', height: 300, steps: [
    { caption: '`counter++` looks like one step, but the CPU does three: **load** the value into a register, **add** 1, **store** it back. Two threads run it at the same time.', boxes: [...heads, c(0, '0')] },
    { caption: 'Thread 1 loads `counter` and sees 0.', boxes: [...heads, ...s1] },
    { caption: 'Before Thread 1 stores, Thread 2 also loads `counter`. It also sees 0.', boxes: [...heads, ...s2] },
    { caption: 'Thread 1 stores 0 + 1. `counter` is now 1.', boxes: [...heads, ...s3] },
    { caption: 'Thread 2 stores its own 0 + 1. `counter` is 1, not 2. One increment is **lost**. In C++ this unsynchronized access is a **data race**, which is undefined behavior, so worse outcomes are allowed too.', boxes: [...heads, ...s3, t2(3, 'store reg + 1', { tone: 'bad' }), c(3, '1 (expected 2)', { tone: 'bad' })] },
    { caption: 'With a `std::mutex`, each thread locks before the read-modify-write. Thread 2 waits until Thread 1 unlocks, then sees 1 and stores 2. (`std::atomic<int>` also fixes this simple counter.)', boxes: [...heads, t1(0, 'lock'), t1(1, 'load 0, store 1'), t1(2, 'unlock'), t2(0, 'lock: waits…', { tone: 'faint' }), t2(3, 'load 1, store 2'), t2(4, 'unlock'), c(1, '1'), c(3, '2', { tone: 'good' })] },
  ] } satisfies Visual;
})();

const deadlock = (() => {
  const t1 = box(30, 100, 140, 56, 'Thread 1');
  const t2 = box(470, 100, 140, 56, 'Thread 2');
  const a = box(250, 30, 140, 50, 'mutex A');
  const b = box(250, 180, 140, 50, 'mutex B');
  return { title: 'Two locks, opposite order', height: 250, steps: [
    { caption: 'Thread 1 locks mutex A.', boxes: [t1, t2, a, b], arrows: [arrow(170, 115, 250, 60, { tone: 'good', label: 'holds' })] },
    { caption: 'At the same time, Thread 2 locks mutex B.', boxes: [t1, t2, a, b], arrows: [arrow(170, 115, 250, 60, { tone: 'good', label: 'holds' }), arrow(470, 145, 390, 205, { tone: 'good', label: 'holds' })] },
    { caption: 'Thread 1 now asks for B and waits. Thread 2 asks for A and waits. Each holds what the other needs, forever. That cycle is a **deadlock**.', boxes: [tone(t1, 'bad'), tone(t2, 'bad'), a, b], arrows: [arrow(170, 115, 250, 60, { label: 'holds' }), arrow(470, 145, 390, 205, { label: 'holds' }), arrow(170, 145, 250, 205, { tone: 'bad', dashed: true, label: 'waits' }), arrow(470, 115, 390, 60, { tone: 'bad', dashed: true, label: 'waits' })] },
    { caption: 'Fix: every thread takes locks in the same order, A then B. Thread 2 waits for A while holding nothing, so no cycle can form. `std::scoped_lock lock(a, b);` locks both safely for you.', boxes: [tone(t1, 'good'), t2, a, b], arrows: [arrow(170, 115, 250, 60, { tone: 'good', label: 'holds' }), arrow(170, 145, 250, 205, { tone: 'good', label: 'holds' }), arrow(470, 115, 390, 60, { tone: 'faint', dashed: true, label: 'waits for A first' })] },
  ] } satisfies Visual;
})();

const virtualMemory = (() => {
  const heads = [text(95, 22, 'Processes'), text(305, 22, 'Page tables'), text(535, 22, 'Physical RAM')];
  const p1 = box(20, 40, 150, 50, 'Process 1', { sub: 'uses 0x1000' });
  const p2 = box(20, 190, 150, 50, 'Process 2', { sub: 'uses 0x1000' });
  const pt1 = box(230, 40, 150, 50, 'page table 1');
  const pt2 = box(230, 190, 150, 50, 'page table 2');
  const frame = (y: number, label: string, extra: Partial<VisualBox> = {}) => box(450, y, 170, 40, label, extra);
  const frames = [frame(40, 'frame 3'), frame(95, 'frame 7'), frame(150, 'frame 9'), frame(205, 'frame 12')];
  const maps = [arrow(170, 65, 230, 65), arrow(170, 215, 230, 215), arrow(380, 65, 450, 115, { label: '0x1000' }), arrow(380, 215, 450, 60, { label: '0x1000' })];
  return { title: 'Virtual addresses and page tables', height: 260, steps: [
    { caption: 'Two processes both use the **virtual address** 0x1000. Each process sees its own private address space.', boxes: [p1, p2], texts: heads },
    { caption: 'The OS keeps a **page table** per process. It maps each virtual page to a physical **frame** in RAM. The same address leads to different memory, which isolates processes.', boxes: [p1, p2, pt1, pt2, ...frames], arrows: maps, texts: heads },
    { caption: 'Process 1 touches 0x5000, which has no mapping yet. The CPU raises a **page fault** and hands control to the kernel.', boxes: [box(20, 40, 150, 50, 'Process 1', { tone: 'bad', sub: 'touches 0x5000' }), p2, tone(pt1, 'bad', { label: 'no entry' }), pt2, ...frames], arrows: [arrow(170, 65, 230, 65, { tone: 'bad' }), maps[1], maps[3]], texts: heads },
    { caption: 'The kernel runs in **kernel mode**, picks a free frame, fills the page table entry and resumes the process. A **system call** such as `VirtualAlloc` or `mmap` also asks the kernel to change these tables.', boxes: [p1, p2, tone(pt1, 'good', { label: 'page table 1', sub: '0x5000 → frame 9' }), pt2, frames[0], frames[1], tone(frames[2], 'good'), frames[3], box(230, 115, 150, 50, 'kernel', { tone: 'accent', sub: 'kernel mode' })], arrows: [maps[0], maps[1], maps[3], arrow(380, 75, 450, 170, { tone: 'good', label: '0x5000' }), arrow(305, 115, 305, 90, { tone: 'accent' })], texts: heads },
  ] } satisfies Visual;
})();

const pyramid = (() => {
  const e2e = box(220, 30, 200, 60, 'End-to-end', { sub: 'few · minutes each' });
  const integration = box(140, 100, 360, 60, 'Integration', { sub: 'some · seconds each' });
  const unit = box(60, 170, 520, 60, 'Unit', { sub: 'many · milliseconds each' });
  return { title: 'The test pyramid for an endpoint SDK', height: 245, steps: [
    { caption: 'Many fast tests at the bottom, few slow ones at the top. Lower tests pinpoint the broken line; higher tests prove the pieces work together.', boxes: [e2e, integration, unit] },
    { caption: '**Unit**: one class with fakes, no real OS. Example: `DefenderCheck` reports Off when a fake registry returns 1 for "real-time monitoring disabled". Runs on every build in milliseconds.', boxes: [faint(e2e, { dashed: false }), faint(integration, { dashed: false }), tone(unit, 'accent')] },
    { caption: '**Integration**: real pieces together. Example: query the real Windows Security Center on a test VM and compare with what the SDK reports.', boxes: [faint(e2e, { dashed: false }), tone(integration, 'accent'), faint(unit, { dashed: false })] },
    { caption: '**End-to-end**: the whole product. Example: a VPN client using the SDK refuses a laptop whose antivirus is turned off. Slow, and harder to debug when it fails.', boxes: [tone(e2e, 'accent'), faint(integration, { dashed: false }), faint(unit, { dashed: false })] },
    { caption: 'The anti-pattern is the "ice-cream cone": mostly end-to-end tests. The suite gets slow and flaky, and a failure says little about where the bug is.', boxes: [box(60, 30, 520, 60, 'End-to-end', { tone: 'bad', sub: 'most tests here' }), box(140, 100, 360, 60, 'Integration'), box(220, 170, 200, 60, 'Unit', { tone: 'bad', sub: 'almost none' })] },
  ] } satisfies Visual;
})();

const fakes = (() => {
  const check = box(20, 110, 150, 56, 'DefenderCheck', { sub: 'logic under test' });
  const iface = box(230, 110, 150, 56, 'IRegistry', { sub: 'interface', dashed: true });
  const real = box(450, 30, 170, 56, 'RealRegistry', { sub: 'reads the registry' });
  const fake = box(450, 190, 170, 56, 'FakeRegistry', { sub: 'returns your values' });
  return { title: 'Injecting a fake at a seam', height: 265, steps: [
    { caption: 'In production, `DefenderCheck` depends on an **interface** `IRegistry`, not on Windows directly. `RealRegistry` implements it by reading the real registry.', boxes: [check, iface, real], arrows: [arrow(170, 138, 230, 138, { label: 'calls' }), arrow(380, 125, 450, 60, { label: 'implemented by' })] },
    { caption: 'In a test, you pass a `FakeRegistry` to the same `DefenderCheck`. That interface is the **seam**. The fake returns whatever the test sets, such as "real-time protection disabled = 1".', boxes: [check, iface, faint(real), tone(fake, 'accent')], arrows: [arrow(170, 138, 230, 138, { label: 'calls' }), arrow(380, 150, 450, 215, { tone: 'accent', label: 'test passes in' })] },
    { caption: 'Assert on the **result**: `EXPECT_EQ(check.RealTimeProtection(), RtpState::Off)`. A test that only checks "the registry was called" passes even if the logic inverts the answer.', boxes: [check, iface, tone(fake, 'accent'), box(20, 200, 200, 50, 'EXPECT result == Off', { tone: 'good' }), box(240, 200, 190, 50, 'only EXPECT_CALL', { tone: 'bad', sub: 'misses wrong logic' })], arrows: [arrow(170, 138, 230, 138), arrow(380, 150, 450, 215, { tone: 'accent' })] },
  ] } satisfies Visual;
})();

const agentLoop = (() => {
  const steps = [
    box(10, 40, 140, 56, 'Pick a task', { sub: 'small, testable' }),
    box(170, 40, 140, 56, 'Give context', { sub: 'files, rules' }),
    box(330, 40, 140, 56, 'Failing test', { sub: 'red on main' }),
    box(490, 40, 140, 56, 'Implement', { sub: 'agent writes fix' }),
    box(490, 190, 140, 56, 'Tests pass', { sub: 'green' }),
    box(330, 190, 140, 56, 'Suite + measure', { sub: 'before / after' }),
    box(170, 190, 140, 56, 'PR with evidence', { sub: 'what · why · tested' }),
    box(10, 190, 140, 56, 'Review', { sub: 'maintainer' }),
  ];
  const links = [arrow(150, 68, 170, 68), arrow(310, 68, 330, 68), arrow(470, 68, 490, 68), arrow(560, 96, 560, 190), arrow(490, 218, 470, 218), arrow(330, 218, 310, 218), arrow(170, 218, 150, 218), arrow(80, 190, 240, 96, { dashed: true, label: 'feedback' })];
  const show = (active: number, tones: Record<number, Tone> = {}) => steps.map((b, i) => i < active ? tone(b, tones[i] ?? 'ink') : faint(b, { dashed: false }));
  return { title: 'A test-first agent harness', height: 265, steps: [
    { caption: 'Pick a small task that a test can prove, and give the agent the context it needs: the relevant files, the project\'s rules and how to run the tests.', boxes: show(2), arrows: links.slice(0, 1) },
    { caption: 'The agent writes the **test first** and you run it on the unchanged code. It must fail. A test that already passes proves nothing about the fix.', boxes: show(3, { 2: 'bad' }), arrows: links.slice(0, 2) },
    { caption: 'Only then does the agent implement the change, and the same test must now pass.', boxes: show(5, { 2: 'bad', 4: 'good' }), arrows: links.slice(0, 5) },
    { caption: 'Verification goes beyond the one test: the full suite, plus a before/after measurement on a named machine for any performance claim. Sanitizer builds belong in this gate too.', boxes: show(6, { 2: 'bad', 4: 'good', 5: 'accent' }), arrows: links.slice(0, 6) },
    { caption: 'The PR states what changed, why, and how it was tested, with the evidence. Review feedback goes back to the agent, and the loop repeats.', boxes: show(8, { 2: 'bad', 4: 'good', 5: 'accent', 6: 'accent' }), arrows: links },
  ] } satisfies Visual;
})();

const posture = (() => {
  const device = box(10, 30, 200, 245, 'Endpoint device', { top: true });
  const sdk = box(25, 62, 170, 40, 'App + OESIS SDK', { tone: 'accent' });
  const check = (y: number, label: string, t?: Tone) => box(25, y, 170, 34, label, { tone: t });
  const before = [check(112, 'Antivirus'), check(152, 'Firewall'), check(192, 'Disk encryption'), check(232, 'Patches')];
  const found = [check(112, 'Antivirus: on, current', 'good'), check(152, 'Firewall: on', 'good'), check(192, 'Encryption: off', 'bad'), check(232, 'Patches: 2 missing', 'bad')];
  const report = box(255, 110, 150, 70, 'Posture report');
  const policy = box(450, 30, 175, 70, 'Policy engine', { sub: 'NAC / VPN / ZTNA' });
  const outcome = (y: number, label: string, t?: Tone) => box(450, y, 175, 36, label, { tone: t });
  return { title: 'A device posture check', height: 290, steps: [
    { caption: 'A device wants to join the network. A VPN or network-access product running on it embeds the OESIS SDK.', boxes: [device, sdk, ...before] },
    { caption: 'The SDK detects the security products installed and asks about their state: is antivirus running with recent definitions, is the firewall on, is the disk encrypted, which patches are missing.', boxes: [device, sdk, ...found] },
    { caption: 'The results become a **posture report** about the device.', boxes: [device, sdk, ...found, tone(report, 'accent', { sub: '2 problems' })], arrows: [arrow(210, 150, 255, 145)] },
    { caption: 'The vendor\'s **policy engine** compares the report with company rules and decides: allow, quarantine to a limited network, or guide the user to fix it.', boxes: [device, sdk, ...found, report, policy, outcome(130, 'Allow', 'faint'), outcome(175, 'Quarantine', 'bad'), outcome(220, 'Remediate: fix issues', 'accent')], arrows: [arrow(210, 150, 255, 145), arrow(405, 130, 450, 70), arrow(537, 100, 537, 175, { tone: 'bad' })] },
    { caption: 'After the user turns on encryption and installs the patches, the next check passes and the device is allowed in.', boxes: [device, sdk, ...found.slice(0, 2), check(192, 'Encryption: on', 'good'), check(232, 'Patches: current', 'good'), tone(report, 'good', { sub: 'no problems' }), policy, outcome(130, 'Allow', 'good'), outcome(175, 'Quarantine', 'faint'), outcome(220, 'Remediate', 'faint')], arrows: [arrow(210, 150, 255, 145), arrow(405, 130, 450, 70), arrow(537, 100, 537, 130, { tone: 'good' })] },
  ] } satisfies Visual;
})();

const twoPointers = (() => {
  const word = 'racecar'.split('');
  const cells = (letters: string[], x0: number, step: number, w: number, tones: Record<number, Tone> = {}) =>
    letters.map((c, i) => box(x0 + i * step, 60, w, 50, c, { tone: tones[i] }));
  const marker = (x: number, label: string, t?: Tone) => box(x, 150, 60, 32, label, { tone: t });
  const pal = (l: number, r: number, t: Tone = 'accent') => {
    const xs = (i: number) => 80 + i * 68;
    return { boxes: [...cells(word, 80, 68, 60, { [l]: t, [r]: t }), marker(xs(l), l === r ? 'L = R' : 'L', t), ...(l === r ? [] : [marker(xs(r), 'R', t)])],
      arrows: [arrow(xs(l) + 30, 150, xs(l) + 30, 110, { tone: t }), arrow(xs(r) + 30, 150, xs(r) + 30, 110, { tone: t })] };
  };
  const s = 'abcabcbb'.split('');
  const win = (l: number, r: number, bad?: number) => {
    const tones: Record<number, Tone> = {};
    for (let i = l; i <= r; i++) tones[i] = 'accent';
    if (bad !== undefined) tones[bad] = 'bad';
    const xs = (i: number) => 40 + i * 72;
    return { boxes: [...cells(s, 40, 72, 60, tones), marker(xs(l), 'L'), marker(xs(r), 'R')],
      arrows: [arrow(xs(l) + 30, 150, xs(l) + 30, 110), arrow(xs(r) + 30, 150, xs(r) + 30, 110)] };
  };
  return { title: 'Two pointers and a sliding window', height: 200, steps: [
    { caption: 'Palindrome check on "racecar": put `L` at the start and `R` at the end. `r` equals `r`, so move both inward.', ...pal(0, 6) },
    { caption: '`a` equals `a`. Move inward again.', ...pal(1, 5) },
    { caption: '`c` equals `c`. Move inward again.', ...pal(2, 4) },
    { caption: 'The pointers meet, so every pair matched: it is a palindrome. Each character was looked at once, so this is O(n) time and O(1) extra space.', ...pal(3, 3, 'good') },
    { caption: 'Sliding window on "abcabcbb", looking for the longest run with no repeated letter. The window `L..R` grows to "abc": length 3.', ...win(0, 2) },
    { caption: '`R` moves onto a second `a`, which is already in the window. Move `L` just past the earlier `a`. The window is "bca", still length 3. Best so far: 3.', ...win(1, 3, 3) },
  ] } satisfies Visual;
})();

export const visuals: Record<VisualId, Visual> = {
  'build-pipeline': build, 'stack-heap': stackHeap, ownership, 'copy-move': copyMove, 'vector-realloc': vectorRealloc,
  'page-objects': pageObjects, vtable, 'abi-layout': abiLayout, 'data-race': dataRace, deadlock,
  'virtual-memory': virtualMemory, 'test-pyramid': pyramid, 'fake-injection': fakes, 'agent-loop': agentLoop,
  'posture-check': posture, 'two-pointers': twoPointers,
};
