import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 6, Testing and SDET. The recurring example is `DefenderCheck`, a class that reports
 * whether Windows Defender real-time protection is On, Off or Unknown by reading the registry
 * through an `IRegistry` interface, so tests can inject a `FakeRegistry`.
 */
export const testingLessons: InterviewLessonSet = {
  'testing-pyramid': {
    minutes: 25,
    problem: `Picture a piece of OESIS, the OPSWAT SDK, that answers one question: is Windows Defender's real-time protection on? **Real-time protection** is the part of Defender that scans files as they are opened. The testing lessons call this piece \`DefenderCheck\`. It's a small class made up for teaching, so don't go looking for it in OPSWAT's real API.

Companies that build OESIS into their own products are called **vendors**. One of them might ship a **VPN client** with OESIS inside. A VPN client is the app that connects a laptop to the company network.

Now a teammate suggests testing \`DefenderCheck\` exactly one way:

1. Install that VPN client on a Windows virtual machine. A **virtual machine**, or VM, is a whole computer simulated in software.
2. Switch real-time protection off.
3. Check that the VPN refuses to connect.

It sounds thorough. But that one test takes 15 minutes, needs a licensed VM image, and sometimes fails just because the network is slow. So what else should you test, at which level, and why? You need to be able to decide, and to explain your reasons.`,
    sections: [
      {
        title: 'Three levels, sorted by how much is real',
        body: `Let's start with the word itself. A **test** is code that runs part of the product with inputs you chose, and checks the result automatically. You don't read the output yourself. The test does that, and says pass or fail.

Tests come in levels. What decides the level is how much of the real system the test runs. Here are the three you'll hear about most.

**Unit tests.** A **unit test** runs one small piece of code, such as one class, inside the test program. But that class may use things that are slow or outside your control. For \`DefenderCheck\`, the big one is the **registry**. The registry is the Windows database of system and app settings, and Defender keeps its on/off setting there.

A unit test doesn't touch the real registry. It swaps in a **test double**. A test double is a stand-in object that the test controls. The same goes for the network, or any other service the class calls. One common kind of test double is a **fake**. A fake is a small working version of the real thing, such as a \`FakeRegistry\` that keeps its values in memory. Unit tests take milliseconds and need no special machine.

**Integration tests.** An **integration test** runs your code together with the real parts it depends on. For OESIS, that could mean \`RealRegistry\` reading the actual Windows registry on a Windows VM. Or it could mean the SDK asking WMI for Defender's status. **WMI** stands for Windows Management Instrumentation. It's a Windows service that answers questions about the system, including Defender's status. Integration tests take seconds to minutes, and they need the right OS.

**End-to-end tests.** An **end-to-end test**, or **E2E test**, runs the whole chain the way a customer uses it. In our example, that's the VPN client with OESIS inside, a real Windows machine, and the policy server. The **policy server** is the company's server that decides which devices may connect. E2E tests take minutes, and they need a lab.

Here are the three side by side:

| Level | What is real | OESIS example | Time | A failure tells you |
|---|---|---|---|---|
| Unit | One class | \`DefenderCheck\` with a \`FakeRegistry\` that returns 1 must report Off | ms | Which function and which input |
| Integration | Your code plus the real OS | \`RealRegistry\` on a Windows 11 VM reads the real Defender value | seconds | A belief about Windows is wrong somewhere on this path |
| End-to-end | The whole product chain | VPN client on a VM with Defender off is refused by the policy server | minutes | Something in a long chain is wrong |

Notice what does *not* decide the level: the framework. GoogleTest, the C++ test framework you met in the build lesson, can run all three kinds. It gets its own lesson soon. A test's level depends only on how much of the code and the environment is real.`,
      },
      {
        title: 'Why the shape is a pyramid',
        body: `So how many of each should you write? The usual answer is a picture. The **test pyramid** shows a healthy mix: many unit tests at the bottom, fewer integration tests in the middle, and a few E2E tests at the top.

Why that shape? Because each step up costs more, in four ways.

- **Speed.** A thousand unit tests finish in seconds, so developers run them on every change. Ten E2E tests can take hours.
- **Flakiness.** A **flaky test** is one that passes and fails on the same code, with nothing changed. Every real network, VM and service adds another way to fail by chance. E2E tests use all of them, so they are the flakiest.
- **Diagnosis.** When a unit test fails, it names one function and one input. When an E2E test fails, something went wrong in the VPN client, OESIS, the VM, the network or the policy server, and someone has to dig.
- **Reach.** Some cases are rare, such as a registry value of 7, or WMI timing out. With a fake, each one is a single line of setup. On a real machine, they are very hard to stage.

Turn the pyramid upside down and you get what people call the **ice-cream cone**: most tests at the top, few at the bottom. That suite is slow, flaky and hard to debug. And here's the catch: once a suite fails for no reason often enough, the team stops trusting it.

So the rule is short. Write each test at the lowest level that can see the bug. Add a higher-level test only for what the lower levels can't see.`,
      },
      {
        title: 'What each level catches that the others miss',
        body: `If unit tests are so cheap, why not write only those? Because each level has a blind spot, and you need the other levels to cover it.

**Unit tests** check your logic. How does a registry value map to On, Off or Unknown? What happens when a read fails? Their blind spot is the fake itself. A fake behaves the way you *believe* Windows behaves. If that belief is wrong, the fake and your code agree with each other, and every unit test passes anyway.

**Integration tests** check those beliefs against the real OS. Here's the classic example, and it takes a moment to follow:

1. \`HKLM\` is short for HKEY_LOCAL_MACHINE. It's the part of the registry that holds settings for the whole machine.
2. 64-bit Windows still runs 32-bit programs, which are built for the older 32-bit processor design.
3. When a 32-bit program reads \`HKLM\\SOFTWARE\\...\`, Windows quietly sends it to \`HKLM\\SOFTWARE\\WOW6432Node\\...\` instead. This is called **registry redirection**.
4. It only stops if the program asks for the 64-bit view.

A fake knows nothing about this. Only running the 32-bit build on real 64-bit Windows shows it.

**E2E tests** check the wiring between products. Does the vendor's client load the SDK? Does the result reach the policy server? Does the server really block the device? One or two E2E tests per main flow are usually enough, because the logic underneath is already tested lower down.`,
      },
    ],
    example: {
      title: 'Three bugs, three levels',
      steps: [
        '**Bug A.** For a registry value of 7, the code reports On. Will a VM show this? Almost certainly not, because real machines almost never hold a 7. But a unit test with a `FakeRegistry` that returns 7 shows it in a millisecond, and the failure points straight at the mapping code. Lowest level that sees it: unit.',
        '**Bug B.** The SDK ships as a 32-bit library. On 64-bit Windows, its registry read is redirected to `WOW6432Node`. In this example the Defender value isn\'t kept there, so the read fails and the SDK returns Unknown. Every unit test still passes. Why? Because `FakeRegistry` has no idea redirection exists. Now run the 32-bit build on a real 64-bit Windows VM, and an integration test fails at once. Lowest level: integration.',
        '**Bug C.** OESIS correctly reports Off. But the vendor\'s client sends its report to the policy server without the Defender field, and the server lets the device in. OESIS\'s own tests can\'t see what the client sends. One E2E test catches it: Defender is off, so the connection must be refused. Lowest level: E2E.',
        '**The close alternative.** What if you had kept only the 15-minute E2E test? Bug A ships, because no VM holds a 7. Bug B shows up only as "VPN refused", and someone spends a day finding which layer failed. And with only unit tests? Bug B ships, because the fake shares your wrong belief about Windows.',
      ],
      result: 'Each bug was caught at the cheapest level that could see it. That\'s why the suite needs many unit tests, some integration tests on real Windows, and a few E2E tests. The single slow E2E test on its own would have missed bug A, and turned bug B into a long hunt.',
    },
    agentMistake: `Here's a mistake agents make a lot: a test that looks like a unit test but quietly reads the real machine. You'll meet \`TEST\` and \`EXPECT_EQ\` properly in the GoogleTest lesson. They come from GoogleTest. For now, \`TEST\` defines one test, and \`EXPECT_EQ(a, b)\` fails that test when \`a\` and \`b\` differ.

\`\`\`cpp
TEST(DefenderCheckBasic, ReportsOn) {
  RealRegistry registry;            // reads THIS machine's registry
  DefenderCheck check(registry);
  EXPECT_EQ(check.RealTimeProtection(), RtpState::On);
}
\`\`\`

On the agent's Windows machine this passes, because Defender happens to be on there. Now run it in CI. **CI** stands for continuous integration. Here it means the server that builds and tests every change. Suppose the CI machine has a third-party antivirus that turned Defender off. The test fails. On a Linux CI machine, it can't even build.

So what is this test really? It's an integration test with a hidden assumption about the machine, filed as a unit test.

Agents also tend to propose a new E2E test for a bug a unit test could pin down. Or they delete a slow integration test "to speed up CI".

How do you catch this? Look in the unit test code for anything that reaches outside the test program: classes whose names start with \`Real\`, such as \`RealRegistry\`, then \`<windows.h>\`, file paths, network calls, or anything that needs admin rights. \`<windows.h>\` is the header for the Windows API, so seeing it in a unit test is a red flag. Then, for each test, ask: "Which level is this, and is it the lowest level that sees this bug?"`,
    verify: `- Run the unit test binary on a machine with no network, as a standard user. The **binary** is the compiled test program. When the code under test is portable, run it on Linux too. The results must be the same everywhere.
- Label tests by level, so you can run and time each level separately. CTest is CMake's test runner. With CMake, \`gtest_discover_tests(defender_check_test PROPERTIES LABELS unit)\` registers each GoogleTest test with CTest and attaches a label. After that, \`ctest -L unit\` should finish in seconds.
- For every bug you fix, write down the lowest level that would have caught it. Then check that a test exists at that level.
- Every so often, count the tests at each level. If the top grows faster than the bottom, the suite is drifting toward the ice-cream cone.`,
    misconception: {
      claim: 'End-to-end tests are the most realistic, so the more of them you have, the better your quality.',
      correction: 'It\'s true that they are the most realistic. They are also the slowest, the flakiest, and the vaguest when they fail. They can only try a few paths, and rare inputs such as a registry value of 7 are hard to stage. Quality comes from catching each bug at the cheapest level that can see it. A few E2E tests on top then prove that the parts are wired together.',
    },
    recap: [
      'A test\'s level depends on how much is real. A unit test runs one class with fakes, an integration test runs your code with the real OS, and an E2E test runs the whole product chain.',
      'Lower levels are faster, less flaky, and point straight at the cause. Higher levels see wiring and real OS behavior that fakes can\'t.',
      'Put each test at the lowest level that sees the bug. But a fake can share your wrong belief about Windows, so you still need integration tests on real machines.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A test builds `DefenderCheck` with a `FakeRegistry` that returns 1, and expects Off. Which level is it?',
        answer: 'It\'s a unit test. Only one class runs, and the registry is replaced by a fake that the test controls. So it needs no Windows, and it runs in milliseconds. It would be an integration test only if it used `RealRegistry` to read a real registry. The nearest wrong answer is "integration, because it uses GoogleTest". But the framework doesn\'t decide the level, and GoogleTest runs integration tests too.',
      },
      {
        kind: 'scenario',
        question: 'Customers report that OESIS says Unknown for Defender on every 64-bit Windows machine. All the unit tests pass. Where do you add a test first, and why?',
        answer: 'Add an integration test that runs the shipped build on a real 64-bit Windows VM, and checks that it reads the real Defender value. Why there? The bug lives where your code meets the OS. A fake can\'t show it, because the fake shares the belief that caused the bug. An E2E test would also fail, but it takes far longer, and it would only say "VPN refused" without naming the layer that broke.',
      },
      {
        kind: 'transfer',
        question: 'Antivirus products recognize malware using **signatures**. Signatures are definition files that describe known malware, and the **signature age** is how old those files are. The SDK gains a helper, `FormatSignatureAge`, that turns that age into text such as "3 days" for the report the policy server shows to administrators. Which kind of test should check the formatting, and what would the other kinds add?',
        answer: 'A plain unit test. Write a GoogleTest `TEST` that calls the function with chosen ages, such as 0 seconds, exactly 1 day and 3 days, and checks the text. It needs no Windows, no registry and no network. It runs in milliseconds, and a failure points straight at the formatter. An integration test would add a check that the report built from the real machine\'s Defender data carries this text in the right field. An E2E test adds the whole path: the VPN client sends the report, and the policy server shows it. The nearest wrong choice is checking the format only through E2E. That works, but it takes minutes, and a failure could come from any layer on the way. (If you\'ve seen C#\'s xUnit test framework, this unit test would be one `[Fact]` method.)',
      },
    ],
    sources: [
      { title: 'The Practical Test Pyramid (Ham Vocke, martinfowler.com)', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
    ],
  },

  'testing-gtest': {
    minutes: 37,
    problem: `Say your first OESIS ticket is to add tests for \`DefenderCheck\`. That's the testing lessons' example class, the one that reports whether Defender's real-time protection is On, Off or Unknown. The team writes its tests with GoogleTest. An agent offers to write 20 tests for you in a minute.

Tempting. But could you tell whether those 20 tests are any good? To review them, you need to read GoogleTest code fluently. Which check does what? What happens after a check fails? How does one test run over many inputs? Those are the questions this lesson answers.`,
    sections: [
      {
        title: 'The class you will test, and your first test',
        body: `**GoogleTest** is Google's test framework for C++. People often call it gtest. Here's the whole workflow in one breath: you write tests, compile them into a test program, and run that program. It prints each result, and it exits with a non-zero code if any test failed. CI is the server that builds and tests every change, and that exit code is what it looks at to decide pass or fail.

Before writing tests, let's read the class they will test. It reads one registry value through an interface called \`IRegistry\`, explained just below the code. That's what lets a test hand it a fake registry instead of the real one. Three words you'll need first:

- The **registry** is the Windows database of system and app settings. Defender keeps its on/off setting there.
- A **DWORD** is a 32-bit number value in the registry. The code holds it in a \`uint32_t\`, which is an unsigned 32-bit integer from \`<cstdint>\`.
- \`std::optional<uint32_t>\` is like a box that holds either a number or nothing. "Nothing" is written \`std::nullopt\`.

\`\`\`cpp
// defender_check.h
#pragma once
#include <cstdint>
#include <optional>
#include <string>

enum class RtpState { On, Off, Unknown };

// R"( ... )" is a raw string: backslashes stay exactly as typed.
inline const std::string kRtpKey =
    R"(SOFTWARE\\Microsoft\\Windows Defender\\Real-Time Protection)";
inline const std::string kRtpValue = "DisableRealtimeMonitoring";

class IRegistry {
 public:
  virtual ~IRegistry() = default;
  // std::nullopt means the value is missing or could not be read.
  virtual std::optional<uint32_t> ReadDword(const std::string& key,
                                            const std::string& name) = 0;
};

class DefenderCheck {
 public:
  explicit DefenderCheck(IRegistry& registry) : registry_(registry) {}
  RtpState RealTimeProtection();
 private:
  IRegistry& registry_;
};
\`\`\`

\`\`\`cpp
// defender_check.cpp
#include "defender_check.h"

RtpState DefenderCheck::RealTimeProtection() {
  std::optional<uint32_t> v = registry_.ReadDword(kRtpKey, kRtpValue);
  if (!v) return RtpState::Unknown;   // cannot read: do not guess
  if (*v == 0) return RtpState::On;   // the "disable" flag is off
  if (*v == 1) return RtpState::Off;
  return RtpState::Unknown;           // unexpected value
}
\`\`\`

That's a lot of new syntax at once, so let's go through it piece by piece.

- \`enum class RtpState { On, Off, Unknown };\` declares a type with exactly three named values. You write them as \`RtpState::On\` and so on. It works much like an \`enum\` in C#.
- \`inline const std::string kRtpKey = ...\` defines a constant right in the header. Why \`inline\`? Without it, every \`.cpp\` file that includes the header would get its own copy of the constant. \`inline\` makes them all share one copy.
- \`IRegistry\` is built from what you learned in the virtual functions lesson. The \`= 0\` makes \`ReadDword\` pure virtual, so \`IRegistry\` is abstract. And \`virtual ~IRegistry() = default;\` is the virtual destructor that lesson insisted on.
- A class like this, where every function except the destructor is pure virtual, is called an **interface**. It works like a C# interface. All it promises is "any object of this type has a \`ReadDword\` function". Because the call is virtual, \`DefenderCheck\` runs whichever \`ReadDword\` the real object supplies. That's what lets a test hand it a fake registry in place of the real one.
- \`explicit DefenderCheck(IRegistry& registry) : registry_(registry) {}\` is the constructor. The part after the colon stores the registry it is given in the member \`registry_\`, which is a reference.
- Why \`explicit\`? A constructor that takes one argument also lets C++ build a \`DefenderCheck\` on its own wherever one is expected and you pass a registry, for example as a function argument. \`explicit\` turns that off, so a \`DefenderCheck\` is only made where you write one.
- \`RtpState DefenderCheck::RealTimeProtection()\` writes the body of a member function outside the class. The \`DefenderCheck::\` prefix says which class it belongs to.
- \`!v\` is true when the optional is empty, and \`*v\` reads the number inside it.

The logic is simplified for teaching. A real product would also cross-check other places where Windows reports Defender's status, such as WMI or Windows Security Center.

For the tests, here's a fake registry that keeps its values in a map. The mocks lesson explains why it's built this way.

\`\`\`cpp
// fake_registry.h (test code only)
#include <map>
#include <utility>
#include "defender_check.h"

class FakeRegistry : public IRegistry {
 public:
  void Set(const std::string& key, const std::string& name, uint32_t v) {
    values_[{key, name}] = v;
  }
  std::optional<uint32_t> ReadDword(const std::string& key,
                                    const std::string& name) override {
    auto it = values_.find({key, name});
    if (it == values_.end()) return std::nullopt;
    return it->second;
  }
 private:
  std::map<std::pair<std::string, std::string>, uint32_t> values_;
};
\`\`\`

Two things to notice. First, \`: public IRegistry\` and \`override\` say that \`FakeRegistry\` supplies the \`ReadDword\` that \`IRegistry\` names. Second, the map's key is a pair of strings, and \`{key, name}\` builds that \`std::pair\`. The rest, \`find\`, \`end()\` and \`it->second\`, works just as it did for \`unordered_map\` in the containers lesson. \`std::map\` is the sorted map from that lesson too.

Now you can write a first test:

\`\`\`cpp
#include <gtest/gtest.h>
#include "fake_registry.h"

TEST(DefenderCheckBasic, ZeroMeansOn) {
  FakeRegistry registry;                       // arrange
  registry.Set(kRtpKey, kRtpValue, 0);
  DefenderCheck check(registry);
  RtpState state = check.RealTimeProtection(); // act
  EXPECT_EQ(state, RtpState::On);              // assert
}
\`\`\`

Let's read it from the top.

- \`TEST\` and \`EXPECT_EQ\` are **macros**. A macro is a name that gets replaced with longer code before the compiler proper sees it. So \`TEST(...)\` quietly expands into code that registers a new test with GoogleTest. The braces that follow become that test's body, and GoogleTest runs it for you.
- \`TEST(SuiteName, TestName)\` defines one test. Tests that share the same first name form a **test suite**. GoogleTest asks that neither name contain an underscore.
- \`EXPECT_EQ(a, b)\` is an **assertion**. An assertion is a check: when \`a\` and \`b\` differ, it records a failure and prints both values.
- One catch with that printout: GoogleTest doesn't know the names \`On\` and \`Off\`, so a failing check on an \`RtpState\` prints something much less readable. Teams fix that by writing an \`operator<<\` for \`RtpState\`. That's a small function that tells \`<<\` how to print the type. You don't need one to start. Just know why the output looks odd if one of these checks fails.
- Most tests follow the same three beats, called **arrange, act, assert**. Arrange sets up the inputs, act calls the code, and assert checks the result. The comments in the test mark each one.

Next comes the build. You compile the tests with CMake and register them with **CTest**. CTest is CMake's test runner. It runs your test programs and collects the results.

\`\`\`cmake
find_package(GTest REQUIRED)   # find the installed GoogleTest library
enable_testing()
add_executable(defender_check_test defender_check_test.cpp defender_check.cpp)
target_link_libraries(defender_check_test PRIVATE GTest::gtest_main)
include(GoogleTest)            # loads the gtest_discover_tests command
gtest_discover_tests(defender_check_test PROPERTIES LABELS unit)
\`\`\`

You never write \`main()\` yourself, because linking \`GTest::gtest_main\` supplies it. \`gtest_discover_tests\` tells CTest about every test inside the binary. The **binary** is the compiled test program. And when you want to run just one test, use \`./defender_check_test --gtest_filter=DefenderCheckBasic.ZeroMeansOn\`.`,
      },
      {
        title: 'EXPECT keeps going, ASSERT stops',
        body: `Every check in GoogleTest comes in two forms. Both test exactly the same condition. The difference is what happens *after* a failure.

- \`EXPECT_EQ\`, \`EXPECT_TRUE\`, \`EXPECT_NE\`, \`EXPECT_LT\` and the rest record a failure and **continue** the test. Use them by default. That way, one run shows you every wrong value, not just the first.
- \`ASSERT_EQ\`, \`ASSERT_TRUE\` and the rest record a failure and **return from the current function** at once. Use them when the rest of the test can't run safely after this check fails.

When would the rest be unsafe? Here's an example. A device's **posture** is its overall security state: is protection on, are the malware definitions up to date, and so on. Suppose \`CollectPosture(registry)\` runs all the checks and returns a \`PostureReport\` with two fields, \`rtp\` and \`compliant\`. If collection fails, it returns \`std::nullopt\` instead.

\`\`\`cpp
TEST(PostureReportTest, DefenderOffMakesDeviceNonCompliant) {
  FakeRegistry registry;
  registry.Set(kRtpKey, kRtpValue, 1);
  std::optional<PostureReport> report = CollectPosture(registry);
  ASSERT_TRUE(report.has_value());        // nothing below makes sense without it
  EXPECT_EQ(report->rtp, RtpState::Off);  // safe: report exists
  EXPECT_FALSE(report->compliant);        // checked even if the line above failed
}
\`\`\`

\`report.has_value()\` is true when the optional holds a report. \`report->rtp\` reads the \`rtp\` field of that report.

So why \`ASSERT_TRUE\` on the first check? Imagine it were \`EXPECT_TRUE\`, and collection failed. The check would record a failure, and the test would carry on to \`report->rtp\`, which reads an empty \`optional\`. That's **undefined behavior**. It means the C++ rules make no promise at all about what happens next. The test program may crash, and lose the results of every later test with it.

Three details trip up almost everyone at first:

- "Returns from the current function" means *only* that function. If an \`ASSERT_*\` fails inside a helper, the helper returns, and the test body carries on after the call. If the test must stop too, write \`ASSERT_NO_FATAL_FAILURE(Helper());\`.
- \`ASSERT_*\` only compiles inside functions that return \`void\`. That's because it works by writing a plain \`return;\` for you.
- \`EXPECT_EQ\` on two C strings compares the wrong thing. A **C string** is text held as a \`const char*\`, which is a pointer to its first character. The literal \`"abc"\` is one. \`EXPECT_EQ\` compares the pointers, meaning the addresses, not the text. Use \`EXPECT_STREQ\` instead, or compare \`std::string\` objects.

One last trick: you can add context to any check with \`<<\`. For example, \`EXPECT_EQ(state, RtpState::Off) << "registry value " << value;\` also prints the value being tested when the check fails.`,
      },
      {
        title: 'Fixtures: shared setup with TEST_F',
        body: `Look back at the first test. It built a \`FakeRegistry\` and a \`DefenderCheck\` by hand. Write ten tests like that, and you copy those lines ten times. A **test fixture** saves you that. It's a class that builds the objects several tests need, so each test starts with them ready. Each test gets its own copy, as you'll see in a moment.

\`\`\`cpp
class DefenderCheckTest : public ::testing::Test {
 protected:
  void SetUp() override {
    registry_.Set(kRtpKey, kRtpValue, 0);   // default: protection on
  }

  FakeRegistry registry_;
  DefenderCheck check_{registry_};
};

TEST_F(DefenderCheckTest, ZeroMeansOn) {
  EXPECT_EQ(check_.RealTimeProtection(), RtpState::On);
}

TEST_F(DefenderCheckTest, OneMeansOff) {
  registry_.Set(kRtpKey, kRtpValue, 1);
  EXPECT_EQ(check_.RealTimeProtection(), RtpState::Off);
}
\`\`\`

Here's what each part does:

- \`: public ::testing::Test\` makes the fixture derive from GoogleTest's own \`Test\` class. \`::testing\` is GoogleTest's namespace, the way \`std\` is the standard library's.
- \`override\` marks \`SetUp\` as replacing the empty virtual \`SetUp\` in \`::testing::Test\`, the same way \`Derived::speak\` replaced \`Base::speak\` in the virtual functions lesson.
- \`protected:\` means only this class and classes derived from it can use the members. So how can a test reach them? Each \`TEST_F\` quietly becomes a small class derived from the fixture, and the test body becomes one of its member functions. That's why the body can write \`registry_\` and \`check_\` directly, with no object in front.
- \`check_{registry_}\` creates \`check_\` from \`registry_\`.
- \`TEST_F(FixtureName, TestName)\` uses the fixture. The first argument must be the fixture's class name.

Now the point that matters most. GoogleTest creates a **fresh fixture object for every test**. It calls \`SetUp()\` before the test body and \`TearDown()\` after it. So when \`OneMeansOff\` sets the value to 1, that change can't leak into the next test. The next test gets a brand-new registry, set back to 0.

Why does the order of the members matter? C++ builds members in the order they are declared. \`registry_\` comes before \`check_\`, so by the time \`check_\` is built, the registry it refers to already exists.

One last rule: a suite name goes with either \`TEST\` or \`TEST_F\`, never both. That's why the first test used a different suite name.`,
      },
      {
        title: 'One test body over many inputs: TEST_P',
        body: `The mapping from registry value to state has several cases. You could write a near-copy of the same test for each one. But that gets noisy fast, and a fix to one copy is easy to forget in the others. A **value-parameterized test** solves this. You write the test body once, and GoogleTest runs it for every value in a list.

\`\`\`cpp
struct RtpCase {
  std::optional<uint32_t> value;   // std::nullopt: value not present
  RtpState expected;
};

class RtpMappingTest : public ::testing::TestWithParam<RtpCase> {};

TEST_P(RtpMappingTest, MapsRegistryValue) {
  const RtpCase& c = GetParam();
  FakeRegistry registry;
  if (c.value) registry.Set(kRtpKey, kRtpValue, *c.value);
  DefenderCheck check(registry);
  EXPECT_EQ(check.RealTimeProtection(), c.expected);
}

INSTANTIATE_TEST_SUITE_P(AllValues, RtpMappingTest, ::testing::Values(
    RtpCase{0u, RtpState::On},
    RtpCase{1u, RtpState::Off},
    RtpCase{2u, RtpState::Unknown},
    RtpCase{0xFFFFFFFFu, RtpState::Unknown},
    RtpCase{std::nullopt, RtpState::Unknown}));
\`\`\`

Here's how the pieces fit together:

- The fixture derives from \`::testing::TestWithParam<T>\`, where \`T\` is the type of one case. Here that's \`RtpCase\`.
- \`TEST_P\` defines the body. Inside it, \`GetParam()\` returns the current case.
- \`INSTANTIATE_TEST_SUITE_P(Prefix, Fixture, generator)\` supplies the cases. \`::testing::Values(...)\` lists them one by one.
- \`0u\` is 0 as an unsigned number. The prefix \`0x\` marks a **hexadecimal** number, which means base 16. \`0xFFFFFFFF\` is 4,294,967,295, the largest value a \`uint32_t\` can hold.
- Each case becomes its own test, with a name like \`AllValues/RtpMappingTest.MapsRegistryValue/2\`. So when a case fails, the name tells you which one broke. Adding a case is one line.

Why these five values and not others? The test design lesson answers that.`,
      },
    ],
    example: {
      title: 'Choosing EXPECT or ASSERT in an agent\'s test',
      steps: [
        '**The input.** An agent writes `EXPECT_TRUE(report.has_value());`, followed by `EXPECT_EQ(report->rtp, RtpState::Off);`. Then, in one CI run, `CollectPosture` fails and the report comes back empty.',
        '**What happens.** The first check records a failure, and the test keeps going. The next line reads `report->rtp` from an empty `optional`. That\'s undefined behavior. On your machine it may print garbage. In CI the whole test program may crash, and then the tests after this one never report at all.',
        '**The decision.** Change the first check to `ASSERT_TRUE`. Keep the later checks as `EXPECT_*`. Why not change them too? Because once a report exists, each field can safely be checked on its own.',
        '**What you see.** The failed run now prints one clear failure for `report.has_value()`, and the test returns. Every other test in the binary still runs and reports.',
        '**The close alternative.** Making every check an `ASSERT_*` also avoids the crash. But suppose both `rtp` and `compliant` are wrong. The run shows only the first one. You fix it, rerun, and only then see the second.',
      ],
      result: 'Use `ASSERT_*` for the one check that guards everything after it, and `EXPECT_*` for the rest. The run stays safe, and one run shows you every wrong field.',
    },
    agentMistake: `Here's something worth knowing before you review an agent's tests. Agent-written GoogleTest code often compiles, passes, and checks almost nothing. Look for these shapes:

\`\`\`cpp
// 1. An assertion that accepts every answer the code can give.
EXPECT_TRUE(state == RtpState::On || state == RtpState::Off ||
            state == RtpState::Unknown);

// 2. No assertion at all: this only proves the call does not crash.
TEST(DefenderCheckBasic, Works) {
  FakeRegistry registry;
  DefenderCheck check(registry);
  check.RealTimeProtection();
}

// 3. A failing test switched off instead of fixed.
TEST(DefenderCheckBasic, DISABLED_UnexpectedValueIsUnknown) { /* ... */ }
\`\`\`

A few quieter ones are worth watching for too:

- \`EXPECT_EQ\` on two \`const char*\`, which compares addresses, not text.
- An \`ASSERT_*\` inside a helper, where the agent assumes it ends the whole test.
- \`GTEST_SKIP()\`, which skips the test. An agent may add it so that a test silently does nothing in CI.

One question finds most of these: "Which wrong implementation would make this test fail?" If you can't name one, the test checks nothing.`,
    verify: `- Do this lesson's exercise. Write 10 tests for \`DefenderCheck\` yourself first. Then ask an agent for 10 more, and review each one with the question above.
- Build and run them with \`cmake --build build && ctest --test-dir build -L unit --output-on-failure\`.
- Read the summary at the end. GoogleTest prints how many tests ran and passed. If any are switched off, it also prints a line such as \`YOU HAVE 1 DISABLED TEST\`. A drop in the count is a red flag.
- Break the code on purpose. Change \`*v == 1\` to \`*v != 0\` in \`RealTimeProtection()\` and rebuild. The cases for 2 and 0xFFFFFFFF must now fail. If they don't, your tests are missing something. Then undo the change.
- Run \`./defender_check_test --gtest_shuffle --gtest_repeat=50\`. That runs the tests 50 times, in a new random order each time. Tests that secretly depend on each other's order will start to fail.`,
    misconception: {
      claim: '`ASSERT_*` is the stronger check, so it\'s safer to use it everywhere.',
      correction: 'Both forms check exactly the same condition. The only difference is what happens after a failure. `ASSERT_*` returns from the current function, so the later checks never run, and one run can hide other wrong values. Save `ASSERT_*` for the places where carrying on would crash or make no sense, such as just before you use a pointer or an `optional` that might be empty.',
    },
    recap: [
      '`TEST` defines a test. `TEST_F` adds a fixture, which GoogleTest creates fresh for every test, with `SetUp()` before the body and `TearDown()` after it.',
      '`EXPECT_*` records a failure and keeps going. `ASSERT_*` records it and returns, but only from the current function.',
      '`TEST_P` with `INSTANTIATE_TEST_SUITE_P` and `::testing::Values` runs one test body over a list of cases, and each case is reported as its own test.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'An `ASSERT_EQ` fails inside a helper function that a test calls. What happens next?',
        answer: 'GoogleTest records the failure, and the helper returns at once. Then the test body carries on after the call, because `ASSERT_*` returns only from the function it\'s in. The nearest wrong answer is "the whole test stops". If you want that behavior, write `ASSERT_NO_FATAL_FAILURE(Helper());` in the test.',
      },
      {
        kind: 'scenario',
        question: 'You must check the same mapping for 12 registry values. The agent wrote 12 almost identical `TEST` functions. What do you change, and what is weak about a single test with a `for` loop instead?',
        answer: 'Replace them with one `TEST_P` body, and list the 12 cases in `INSTANTIATE_TEST_SUITE_P` with `::testing::Values`. Each case is then reported as its own test with an index, and adding a case is one line. What about a single test with a loop? It does run every value. But when it fails, it doesn\'t say which value failed, unless you add `<< value` to the check. And an `ASSERT_*` inside the loop stops at the first bad value and hides the rest.',
      },
      {
        kind: 'transfer',
        question: 'You must test `ParseVersion`, which turns text such as "5.9.1234" into a `std::optional<Version>` with the fields `major`, `minor` and `build`, and returns `std::nullopt` for bad input. Which checks do you write for one valid string, and how do you cover six strings, two of them invalid?',
        answer: 'For one valid string, start with `ASSERT_TRUE(v.has_value());`. Reading `v->major` from an empty `optional` is undefined behavior, so nothing after that line is safe without it. Then write one `EXPECT_EQ` per field, so one run shows every wrong field. For six strings, write one `TEST_P` body. Each case holds the input text and the expected result, which is either nothing or the three numbers. List the cases in `INSTANTIATE_TEST_SUITE_P`. Every case, including the invalid ones such as "5.9" and "abc", is then reported as its own test. The nearest wrong choice is starting with `EXPECT_TRUE`. When parsing fails, the test carries on into the undefined read and may crash the whole test program. (If you\'ve seen C#\'s xUnit test framework, `TEST_P` plays the role of a `[Theory]` method with one `[InlineData]` row per case.)',
      },
    ],
    sources: [
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
      { title: 'GoogleTest Advanced Topics (value-parameterized tests, sub-routine assertions)', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },

  'testing-mocks': {
    minutes: 35,
    problem: `Here's the bind you're in. \`DefenderCheck\` has to read the Windows registry. That's the database where Windows keeps system and app settings.

But your unit tests run in CI. CI is the server that builds and tests every change, and yours runs on Linux machines. Linux has no registry.

Even on Windows, you can't just switch Defender off and on between tests. That needs admin rights. It can also run into **tamper protection**. Tamper protection is a Defender feature that blocks outside changes to its settings, so it may simply refuse.

And yet you still need to test what \`DefenderCheck\` does with every possible registry answer, in milliseconds, on any OS. How?

You've already used the answer once: the \`FakeRegistry\` in the GoogleTest lesson. This lesson explains why it works, and which kind of test double fits which job.`,
    sections: [
      {
        title: 'Hide the OS behind an interface',
        body: `Let's name the problem first. A **dependency** is something your code needs but doesn't compute itself. The registry is one. The clock and the network are others. \`DefenderCheck\` depends on the registry, and that's what makes it hard to test.

The fix has two parts. First, your code reaches the dependency only through an **interface**. In C++, an interface is a class whose functions are all **pure virtual**, apart from a virtual destructor. A pure virtual function is declared \`= 0\` and has no body. Second, your code never creates the object behind the interface. The caller supplies it.

\`\`\`cpp
class IRegistry {
 public:
  virtual ~IRegistry() = default;
  virtual std::optional<uint32_t> ReadDword(const std::string& key,
                                            const std::string& name) = 0;
};
\`\`\`

In production, \`RealRegistry\` implements that interface with the Windows API:

\`\`\`cpp
// real_registry.cpp (Windows only)
#include <windows.h>

std::optional<uint32_t> RealRegistry::ReadDword(const std::string& key,
                                                const std::string& name) {
  DWORD data = 0;
  DWORD size = sizeof(data);
  LSTATUS rc = RegGetValueA(HKEY_LOCAL_MACHINE, key.c_str(), name.c_str(),
                            RRF_RT_REG_DWORD | RRF_SUBKEY_WOW6464KEY,
                            nullptr, &data, &size);
  if (rc != ERROR_SUCCESS) return std::nullopt;  // missing, wrong type, denied
  return data;
}
\`\`\`

You don't need to memorize this, but you should be able to read it. Line by line:

1. \`RegGetValueA\` is the Windows function that reads one registry value.
2. \`HKEY_LOCAL_MACHINE\` picks the machine-wide part of the registry.
3. \`key.c_str()\` passes the text as a \`const char*\`, because that's the type the Windows API expects.
4. The flags are joined with \`|\`, which is **bitwise OR**. Bitwise OR combines several options into one number.
5. Here the flags ask for the 64-bit view, and for a DWORD only. A **DWORD** is a 32-bit number value in the registry.
6. \`&data\` and \`&size\` pass the addresses of those two variables. That way the function can write the value and its size straight into them.
7. \`rc\` is the result code. \`ERROR_SUCCESS\` means the read worked. Anything else becomes \`std::nullopt\`.

That 64-bit flag, \`RRF_SUBKEY_WOW6464KEY\`, deserves a second look. It asks for the 64-bit registry view even from a 32-bit build. That's exactly what avoids the redirection bug from the pyramid lesson.

Now look at how \`DefenderCheck\` gets its registry: it takes an \`IRegistry&\` in its constructor. It never creates one itself. Handing an object its dependencies from outside like this, instead of letting it create them, is called **dependency injection**.

Why bother? Because it gives you a **seam**. A seam is a place where you can swap one implementation for another without editing the code that uses it. Production plugs in the real registry, and a test plugs in a fake.

\`\`\`cpp
// Production
RealRegistry registry;
DefenderCheck check(registry);

// Test
FakeRegistry registry;
registry.Set(kRtpKey, kRtpValue, 1);
DefenderCheck check(registry);   // the same class, fed scripted values
\`\`\`

\`DefenderCheck\` can't tell the difference, because all it knows is \`IRegistry\`. If you've used interfaces in C# to make a class testable, this is the same idea.

Is it free? Almost. The cost is one virtual call per read, which is tiny next to the registry read itself.

C++ has two other kinds of seam, and you'll see both in real code:

- A **template parameter**. Templates, a later lesson, let the compiler fill in a type for you, so the swap is chosen at compile time.
- **Linking a different file**. The test build links a different \`.cpp\` file that defines the same functions.

The interface seam is the easiest of the three to read, so it's the usual choice.`,
      },
      {
        title: 'Five kinds of test double',
        body: `**Test double** is the general name for any object that stands in for a real dependency during a test. Think of a stunt double in a film, who takes the star's place for one scene. The analogy stops there, though. Test doubles come in several kinds that do different jobs, and people often call all of them "mocks", which hides the difference.

| Kind | What it does | OESIS example |
|---|---|---|
| Dummy | Fills a parameter and is never used | A logger passed in on a path that never logs |
| Stub | Returns fixed answers, with no logic | \`ReadDword\` returns 1 for any key |
| Fake | A small working version of the real thing | \`FakeRegistry\`, a map from (key, name) to value; missing entries return \`std::nullopt\` |
| Spy | A stub that also records how it was called | Counts reads and stores the key names for the test to inspect |
| Mock | Is told in advance which calls to expect, and fails the test if the calls differ | gMock \`MockRegistry\` with \`EXPECT_CALL\` |

Does the difference really matter? Let's put a stub and a fake side by side. Suppose someone makes a typo in the key path.

- A stub that returns 1 for any key can't notice. It answers 1 to the wrong key too, so the test still sees Off, and the typo passes.
- \`FakeRegistry\` answers only for the exact key and name it was given. With the typo, it returns \`std::nullopt\`. The state becomes Unknown, and a test that expects Off fails. The fake caught the bug.

There's a catch with fakes, though. A fake carries a belief about the real thing. For example, \`FakeRegistry\` believes "\`RealRegistry\` returns \`std::nullopt\` when access is denied". What if that belief is wrong?

You check it with a **contract test**. A contract test is one set of tests that you run against both \`FakeRegistry\` and \`RealRegistry\`, the second one on a Windows VM. A VM, or virtual machine, is a whole computer simulated in software. If both pass the same tests, the fake and the real thing can't quietly drift apart.`,
      },
      {
        title: 'gMock, and the trap of testing the mock',
        body: `You won't write mock classes by hand. **gMock** is the mocking library that ships with GoogleTest, and it writes a mock class for you.

\`\`\`cpp
#include <gmock/gmock.h>

class MockRegistry : public IRegistry {
 public:
  MOCK_METHOD(std::optional<uint32_t>, ReadDword,
              (const std::string& key, const std::string& name), (override));
};

TEST(DefenderCheckMock, ValueOneMeansOff) {
  MockRegistry registry;
  EXPECT_CALL(registry, ReadDword(kRtpKey, kRtpValue))
      .WillOnce(::testing::Return(std::optional<uint32_t>(1)));
  DefenderCheck check(registry);
  EXPECT_EQ(check.RealTimeProtection(), RtpState::Off);
}
\`\`\`

Here's what's going on:

- \`MOCK_METHOD(return type, name, (parameters), (override))\` creates the method. If the interface method were \`const\`, the last part would be \`(const, override)\`.
- \`EXPECT_CALL\` says, before the code runs, that this method will be called with these arguments. \`WillOnce(Return(x))\` scripts the answer for one call.
- Two more you'll see often: \`::testing::_\` matches any argument, and \`.Times(n)\` sets how many calls to expect.
- When the mock is destroyed at the end of the test, gMock checks that every expectation was met. If one wasn't, the test fails.

That test is fine, and the reason is its last line. That line checks the **outcome**. The outcome is the state \`DefenderCheck\` actually returns. Now compare it with this one:

\`\`\`cpp
TEST(DefenderCheckMock, ReadsRegistry) {
  MockRegistry registry;
  EXPECT_CALL(registry, ReadDword(::testing::_, ::testing::_))
      .WillOnce(::testing::Return(std::optional<uint32_t>(1)));
  DefenderCheck check(registry);
  check.RealTimeProtection();   // result ignored
}
\`\`\`

What does this one prove? It passes whether \`DefenderCheck\` reports On, Off or Unknown for the value 1. It passes when the key is wrong. All it proves is that the code called the registry once. It checks the mock's own script, and nothing about the product.

A related problem is **over-specification**. That's when a test expects exact call counts or call orders that were never requirements. Say someone adds a cache, so two checks now share one registry read. A \`.Times(2)\` expectation fails, even though the behavior is correct.

So when should you use which? A rule of thumb:

- For **queries**, use a fake or a stub, and assert on the result. A query is a call that only asks for information, such as reading the registry or asking Windows for Defender's status.
- Use mock expectations only when **the call itself is the required behavior**. One example is "notify the vendor's callback exactly once when the state changes". A **callback** is a function a vendor hands to OESIS, so OESIS can call it when something happens. Another example is "never write to the registry", which gMock expresses with \`.Times(0)\`.`,
      },
    ],
    example: {
      title: 'Testing the "cannot read" case with a fake',
      steps: [
        '**The requirement.** Suppose the registry value can\'t be read, for example because access is denied. Then `DefenderCheck` must report Unknown, and never On. Why so strict? A false On would let an unprotected device onto the network.',
        '**Why a real machine is hard.** To make the read fail for real, you would have to change the key\'s permissions. That needs admin rights, tamper protection may block it, and it can leave the VM broken for the next test.',
        '**The decision.** Use `FakeRegistry`, and simply leave the value unset. `ReadDword` then returns `std::nullopt`, which is what `RealRegistry` returns for any failed read. The test expects `RtpState::Unknown`.',
        '**What you see.** Suppose an agent wrote the first version of `RealTimeProtection()`, and it started with `if (v.value_or(0) == 0) return RtpState::On;`. `value_or(0)` quietly turns a missing value into 0. So the fake test fails with On instead of Unknown, in under a millisecond, on a Linux CI runner. A **runner** is the machine that runs a CI job. After the fix, the test passes.',
        '**The close alternative.** A mock with `EXPECT_CALL(registry, ReadDword(_, _)).WillOnce(Return(std::nullopt))` and no check on the result also runs the failure path. But it passes even with the buggy `value_or(0)` code, because all it checks is that the read happened.',
      ],
      result: 'The fake made a hard-to-stage failure cheap to test, and the outcome assertion caught the bug. Still, keep one integration test on a real Windows VM. It confirms that `RealRegistry` really returns `std::nullopt` when access is denied, because the fake is only as true as that belief.',
    },
    agentMistake: `Agents reach for mocks because mocks are quick to generate. Then they make the same few mistakes:

- **Testing the mock.** The test has an \`EXPECT_CALL\` and a call, but never checks what the code returned. It passes for any logic.
- **Fitting the mock to the bug.** A test fails, so the agent changes the scripted return value, or the expected result, until it passes. That's why you read the diff of every test the agent touched, as carefully as the product code.
- **Mocking the class under test.** The agent mocks \`DefenderCheck\` itself, or one of its methods, so the real logic never runs.
- **A stub where a fake is needed.** The agent writes \`ON_CALL(registry, ReadDword(_, _)).WillByDefault(Return(...))\`. \`ON_CALL\` sets a default answer without expecting any call. With \`_\` for both arguments, it answers every key, so a wrong key path is never noticed.

How do you catch these? For each test, name one wrong implementation it would fail on. Then actually try it. Swap the \`On\` and \`Off\` returns in \`RealTimeProtection()\` and run the suite. Every test that still passes is checking something other than the logic.`,
    verify: `- Break the logic on purpose. Swap \`On\` and \`Off\`, or delete the \`*v == 1\` check, and confirm the behavior tests fail. A test that stays green is testing the mock.
- Build the unit test target on Linux. Advapi32 is the Windows library that holds the registry functions. If the target compiles and links without \`<windows.h>\` or Advapi32, the seam is clean.
- Run a contract test against \`RealRegistry\` on a Windows VM. An existing value must return its number, and a missing value must return \`std::nullopt\`. This keeps \`FakeRegistry\` honest.
- In gMock, wrap a mock as \`::testing::StrictMock<MockRegistry>\` when any unexpected call should fail the test. Wrap it as \`::testing::NiceMock<MockRegistry>\` when extra calls don't matter.`,
    misconception: {
      claim: 'Mock, fake and stub are three names for the same thing.',
      correction: 'They\'re all test doubles, but they do different jobs. A stub or a fake supplies data, and then the test checks the result your code produced. A mock checks the calls themselves. So what happens if you use mocks for plain data reads? Your tests end up checking how the code talks to the registry, instead of what it decides. That\'s exactly how a test passes while the logic is wrong.',
    },
    recap: [
      'Reach the OS only through an interface such as `IRegistry`, and inject it. Tests pass a fake through the same seam that production uses for `RealRegistry`.',
      'Stubs return fixed answers, fakes are small working versions, spies record calls, and mocks verify calls. For reads, prefer fakes and assert on outcomes.',
      'A test that only checks that a mock was called passes for any logic. Prove that each test fails when the logic is broken.',
    ],
    checks: [
      {
        kind: 'quick',
        question: '`FakeRegistry` stores values in a map and returns `std::nullopt` for anything it was not given. Is it a stub, a fake or a mock, and why does that matter for a typo in the key path?',
        answer: 'It\'s a fake, because it has real, simple behavior: it answers only for the exact key and name. So if `DefenderCheck` asks for a misspelled key, the fake returns `std::nullopt`. The state becomes Unknown, and a test that expects Off fails. The nearest wrong choice is a stub that returns 1 for any key, because it lets the typo pass. And it isn\'t a mock, because it sets no expectations about calls.',
      },
      {
        kind: 'scenario',
        question: 'An agent adds a 60-second cache to `DefenderCheck`. Five mock-based tests now fail with "expected to be called twice, actual: called once". The tests that check returned states all pass. What do you do?',
        answer: 'Rewrite the five tests to check outcomes, because the number of registry reads was never a requirement. Then test the real new requirement, which is the cache. Inject a clock. Here a clock is an object the code asks for the time, so the test can move time forward itself. Read once, change the fake\'s value, and check that the old state comes back before 60 s and the new state after. The nearest wrong move is changing `.Times(2)` to `.Times(1)`. CI turns green, but the tests stay brittle, and nothing checks that the cache expires.',
      },
      {
        kind: 'transfer',
        question: 'A new SDK check asks a product\'s local web service for its latest signature date. Signatures are the definition files that describe known malware. The check talks to the service over **HTTP**. HTTP is the request-and-response protocol of the web. How do you apply the same idea, so the check\'s logic can be tested in milliseconds?',
        answer: 'Put the HTTP call behind an interface. For example, `IHttpClient` with one pure virtual `Get(url)` that returns a status code and a body. Then pass it into the check, just as `DefenderCheck` receives an `IRegistry`. Production passes a class that uses a real HTTP library such as libcurl. The test passes a fake that returns scripted answers: a `200` with a date, a `500`, a body that isn\'t valid, and a timeout. A `200` means success, and a `500` means a server error. Then assert on the outcome, such as Unknown for the timeout. The nearest wrong option is calling the real service. The test becomes slow and flaky, it needs the product installed, and it can\'t easily produce a `500` or a timeout. (C# code does the same thing. There you give `HttpClient` a fake `HttpMessageHandler`, which is the object that actually sends each request.)',
      },
    ],
    sources: [
      { title: 'gMock for Dummies', url: 'https://google.github.io/googletest/gmock_for_dummies.html' },
      { title: 'Test Double (Martin Fowler)', url: 'https://martinfowler.com/bliki/TestDouble.html' },
    ],
  },

  'testing-design': {
    minutes: 34,
    problem: `OESIS has a second Defender rule, and this one is about age. Defender recognizes malware using **signatures**. Signatures are definition files that describe known malware. The rule says they must be at most 7 days old for the device to pass.

An agent writes two tests: one with 1-day-old signatures, and one with 30-day-old signatures. Both tests pass, and the agent reports that the function is covered.

Is it? You can probably feel that two tests aren't enough. But a feeling won't convince anyone. You need a method that picks inputs likely to find bugs, with a reason for each input. Then you can show the agent exactly what it missed.`,
    sections: [
      {
        title: 'Group the inputs that behave the same',
        body: `You can't test every input. A \`uint32_t\` alone has more than four billion values. So the first move is to sort the inputs into groups.

The **specification**, or spec for short, is the written statement of what the code must do. An **equivalence partition** is a group of inputs that the spec says should be handled the same way.

Here's the reasoning behind partitions. If the code is right for one value in the group, it's probably right for the others too. So one test per partition covers the whole group.

Build your partitions from the requirement, not from the code. And include the **invalid** partitions too. Those are inputs that should be rejected, or that come from a failure.

Let's try it on \`DefenderCheck\`. It reads one number from the registry, where Windows keeps its settings. Here are the partitions for that value:

| Partition | Example input | Expected |
|---|---|---|
| Protection on | 0 | On |
| Protection off | 1 | Off |
| Unexpected number | 2 to 4294967295 | Unknown |
| Value cannot be read | \`std::nullopt\` | Unknown |

Look at the last two rows. Both give Unknown, so why are they separate partitions? Because they have different causes, and they run different code. A bug in one path won't show up in the other.

One more thing that's easy to miss: inputs are more than function arguments. Does the process run as admin? Which Windows version does it run on? Is a third-party antivirus installed? Those are inputs too, and each has its own partitions. The CI lesson shows how to combine them.`,
      },
      {
        title: 'Bugs live at the edges',
        body: `Partitions tell you which groups to test. But which value should you pick from each group? Experience gives a clear answer: bugs collect at edges. A programmer writes \`<\` where the spec meant \`<=\`, or counts from the wrong end.

So you test **boundary values**. A boundary value is an input right at the edge of a partition. You test it together with the inputs just inside and just outside that edge.

Here's the signature-age function. A \`time_point\` is one moment in time. Subtract one from another, and you get a duration: how much time passed between them.

\`\`\`cpp
using Clock = std::chrono::system_clock;
constexpr auto kMaxAge = std::chrono::hours(24 * 7);

enum class Freshness { Fresh, Stale, Invalid };

// "now" is a parameter, so a test can choose the exact time.
Freshness CheckSignatures(Clock::time_point last_update, Clock::time_point now) {
  if (last_update > now) return Freshness::Invalid;  // future date: clock skew or tampering
  return (now - last_update <= kMaxAge) ? Freshness::Fresh : Freshness::Stale;
}
\`\`\`

A few pieces of syntax to unpack:

- \`std::chrono\` is the standard time library.
- \`using Clock = ...\` gives the system clock a short name.
- \`constexpr\` makes \`kMaxAge\` a constant that is fixed at compile time.
- \`cond ? a : b\` gives \`a\` when the condition is true, and \`b\` otherwise. C# has the same operator.
- The comment mentions **clock skew**. Clock skew means a clock that is set wrong, so a date can look like it is in the future.

For "at most 7 days old", there are three partitions. Future dates are invalid. Ages from 0 to 7 days are fresh. Ages over 7 days are stale. Now find the edges between them. These are the boundaries to test:

| Age of signatures | Why | Expected |
|---|---|---|
| −1 second (in the future) | Just outside the valid range | Invalid |
| 0 (updated this second) | Lower edge | Fresh |
| 7 days − 1 second | Just inside | Fresh |
| Exactly 7 days | The edge itself | Fresh |
| 7 days + 1 second | Just outside | Stale |

Notice the "exactly 7 days" row. "At most 7 days" means exactly 7 days is still fresh. But many specs don't say which side the edge belongs to. When yours doesn't, ask. Then write the answer into the test name, such as \`ExactlySevenDaysIsFresh\`, so the next reader doesn't have to ask again.

The same idea works for the registry value. Its boundaries are 0, 1 and 2, plus the largest value, 4294967295.

Why is \`now\` a parameter, instead of something the function looks up itself? So that each test can build its times exactly:

\`\`\`cpp
TEST(SignatureAge, ExactlySevenDaysIsFresh) {
  const Clock::time_point now = Clock::now();
  EXPECT_EQ(CheckSignatures(now - kMaxAge, now), Freshness::Fresh);
}

TEST(SignatureAge, OneSecondOverIsStale) {
  const Clock::time_point now = Clock::now();
  EXPECT_EQ(CheckSignatures(now - kMaxAge - std::chrono::seconds(1), now),
            Freshness::Stale);
}
\`\`\``,
      },
      {
        title: 'When things go wrong: negative tests',
        body: `Partitions already included some invalid inputs. A **negative test** focuses on them. It checks that the code behaves safely when an input is invalid or a dependency fails.

What does "safely" mean here? Think about what a wrong answer costs. A false "On" lets an unprotected laptop onto the company network. A **posture check** is a check on a device's security state, like this one. In a security product, a posture check should **fail closed**. Failing closed means that when the check can't be sure, it reports Unknown or non-compliant. It never reports the answer that lets the device in. Think of a door with an electronic lock that stays locked when the power goes out.

Here are negative cases for the Defender checks:

- The registry value is missing, or access to it is denied. Or it has the wrong type, such as text instead of a number.
- WMI is unavailable, or doesn't answer within the time limit. WMI is the Windows service that answers questions about the system, including Defender's status.
- The Defender service is stopped. Or Defender isn't installed at all, which can happen on Windows Server, where it can be removed.
- The signature date is in the future, or can't be parsed.

With an injected fake, each of these failures is one line of setup. On a real machine, most of them need admin rights and careful cleanup. So run them on virtual machines, as integration tests, only for the few cases where you're unsure how the real OS behaves. A virtual machine, or VM, is a whole computer simulated in software.`,
      },
      {
        title: 'When history matters: state transitions',
        body: `Everything so far had one input and one answer. But some behavior depends on history as well as on the current input. For that kind of code, you build a small model first. Three words you'll need:

- A **state** is a situation the code can be in, such as On or Off.
- An **event** is something that happens to it, such as the next registry read.
- A **transition** is a move from one state to another, caused by an event.

Then you test each transition.

Here's a concrete case. Suppose OESIS can watch Defender for a vendor, and call the vendor whenever the state changes. A vendor is a company that builds OESIS into its own product. OESIS calls the vendor through a **callback**. A callback is a function the vendor hands to OESIS, so that OESIS can call it when something happens. The watcher has one function, \`Poll()\`, that OESIS calls again and again. Each call reads the registry and compares the result with the last state.

| From | Event (next read) | To | Callback? |
|---|---|---|---|
| Start | reads 0 | On | Yes, first state |
| On | reads 0 | On | No |
| On | reads 1 | Off | Yes |
| Off | read fails | Unknown | Yes |
| Unknown | reads 0 | On | Yes |

To test a row, use a fake whose value you change between \`Poll()\` calls. For the callback, use a **spy**. A spy is a stand-in that records every call it receives, so the test can check them afterwards.

Test the "No" rows too. It's tempting to test only the rows where something happens. But imagine a watcher that calls back on every poll, whether anything changed or not. It floods the vendor's product, and only the On to On row shows it.`,
      },
    ],
    example: {
      title: 'Choosing inputs for CheckSignatures',
      steps: [
        '**Start from the requirement.** It gives three partitions. Future dates are invalid, ages from 0 to 7 days are fresh, and ages over 7 days are stale.',
        '**Pick the boundaries.** −1 s, 0, 7 days − 1 s, exactly 7 days, and 7 days + 1 s. That\'s five tests, each with a stated reason.',
        '**Run them against the agent\'s version.** The agent wrote `return (now - last_update < kMaxAge) ? Freshness::Fresh : Freshness::Stale;`, with no check for future dates. Exactly 7 days returns Stale, so `ExactlySevenDaysIsFresh` fails. The code uses `<` where the spec needs `<=`. The −1 s case returns Fresh. Why? Because a negative age is less than 7 days. By the same logic, a signature dated three years in the future would pass.',
        '**What you found.** Two real bugs. And the agent\'s 1-day and 30-day tests passed on both versions, buggy and fixed. Both values sit in the middle of a partition, far from any edge.',
        '**The close alternative.** What about generating 20 random ages between 1 and 30 days? You get more tests, with the same blind spots. The chance of hitting exactly 7 days, to the second, is tiny. And no random age in that range is negative.',
      ],
      result: 'Five chosen inputs found two bugs that two typical inputs missed. And each of those five inputs can be justified from the requirement.',
    },
    agentMistake: `Agents tend to test round, typical values, such as 1 day and 30 days, and only the **happy path**. The happy path is the case where everything works as expected.

A subtler mistake is taking expected values from the code instead of from the spec. The agent runs the function, sees what it returns, and writes that into the assertion.

\`\`\`cpp
// Written by running the buggy code and copying its answer.
TEST(SignatureAge, SevenDays) {
  const Clock::time_point now = Clock::now();
  EXPECT_EQ(CheckSignatures(now - kMaxAge, now), Freshness::Stale);
}
\`\`\`

This one is sneaky. It looks like a proper boundary test, and it locks the bug in. Someone later fixes \`<\` to \`<=\`, sees this test fail, and may "fix" the code right back.

How do you catch it? Ask where each expected value came from. Every expected value must trace back to a sentence in the requirement. Then compare the agent's tests with your partition and boundary table. A missing row is a missing test.`,
    verify: `- Put the partition and boundary table in your PR description, one row per test. Then a reviewer can see gaps at a glance.
- Break the comparison on purpose. Change \`<=\` to \`<\` and rerun: \`ExactlySevenDaysIsFresh\` must fail. Then change \`last_update > now\` to \`last_update >= now\`: the age-0 test must fail, because a signature updated this second would become Invalid.
- For each negative test, check two things. Does the fake really produce the failure, for example by leaving the value unset? And is the expected result the fail-closed one?`,
    misconception: {
      claim: 'More test cases means better testing, so 50 generated cases beat 5 chosen ones.',
      correction: 'Tests inside the same partition mostly repeat each other. Fifty ages between 1 and 30 days check the middle of two partitions fifty times. They never touch the edge at 7 days, or a future date. Good coverage of the inputs comes from one case per partition, plus the boundaries and the failure cases, each one chosen for a reason.',
    },
    recap: [
      'Split the inputs into partitions that the spec treats the same way, including invalid and failure partitions. Then test one value from each.',
      'Bugs gather at edges. So test each boundary, plus the values just inside and just outside it.',
      'Negative tests check that a security check fails closed. State-transition tests check behavior that depends on history, including the transitions that must do nothing.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'For "signatures must be at most 7 days old", which ages are the boundary values?',
        answer: 'At the upper edge: 7 days − 1 second, exactly 7 days, and 7 days + 1 second. At the lower edge: 0 and −1 second. These are the points where a `<` versus `<=` mistake, or a missing future-date check, changes the answer. The nearest wrong choice is 1 day and 30 days. They\'re valid tests, but each sits in the middle of a partition, so the correct code and the buggy code both pass them.',
      },
      {
        kind: 'scenario',
        question: 'A WMI query for Defender\'s status can succeed with protection on, succeed with protection off, fail with access denied, or time out after 5 seconds. List the partitions and the expected result for each in a fail-closed design.',
        answer: 'There are four partitions. Success with protection on gives On. Success with protection off gives Off. Access denied gives Unknown, and so does a timeout. Why keep the last two apart if they give the same result? Because different code handles them, and the timeout path must also stop waiting. A fake WMI client that returns "access denied" or "timed out" turns each one into a fast unit test. The nearest wrong design maps failures to Off, because that reports a state nobody observed. Mapping them to On is worse, because an unprotected device could pass.',
      },
      {
        kind: 'transfer',
        question: 'An SDK setting, `scan_timeout_s`, is read as text from a config file and must be a whole number of seconds from 1 to 300. Choose partitions and boundary values.',
        answer: 'Start with the partitions. Valid is 1 to 300. Too small is 0 or negative, and too large is above 300. The text itself can also be wrong: not a whole number, such as "abc" or "2.5"; empty; or too large for the integer type, such as "12345678901". The boundaries are 0, 1 and 2 at the lower edge, and 299, 300 and 301 at the upper edge. Each row becomes one `TEST_P` case with the input text and the expected result, which is a number or an "invalid" error. Watch the "2.5" row in C++. You met `stoi` in the coding basics lesson: it turns text into an `int`. But `std::stoi("2.5")` returns 2 without an error, because it stops at the first character that isn\'t part of a number. So the parser must check that it used the whole text. The nearest wrong plan is one valid number plus one obviously wrong string. It misses the off-by-one errors at 0, 1, 300 and 301, which is exactly where range checks usually break.',
      },
    ],
    sources: [
      { title: 'GoogleTest Advanced Topics (value-parameterized tests)', url: 'https://google.github.io/googletest/advanced.html' },
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
    ],
  },

  'testing-flaky': {
    minutes: 38,
    problem: `Your own AnyPS5 work has an example of this problem. One test there checked a **lock**. A lock lets one program or thread claim a file or some data, so others must wait until it is released. That file lock test passed when it ran alone. But it sometimes aborted when the full suite ran in parallel with other builds, with no change to the code it tested.

At OESIS the same thing happens at a larger scale, and the math is unkind. Say you have 1,000 tests, and each one fails by chance only 0.1% of the time. The chance that all 1,000 pass is 0.999^1000. So a full run has at least one false failure about 63% of the time, because 1 − 0.999^1000 is about 0.63.

People then learn to press "rerun". And one day, a real bug gets rerun away.`,
    sections: [
      {
        title: 'What makes a test flaky',
        body: `A **flaky test** is one that passes and fails on the same code, with nothing changed. So where does the randomness come from? Almost always from something the test doesn't control. There are four usual families.

- **Timing.** The test sleeps for a fixed time, or uses a short timeout, and hopes another thread or process is done by then. On a busy CI machine, sometimes it isn't. CI is the server that builds and tests every change, and it often runs many jobs at once.
- **Order and shared state.** One test leaves something behind, and another test depends on it. The leftover might be a file, a registry key, a global variable, or a cached singleton. A **singleton** is one shared object that lives for the whole program. The suite passes in one order and fails in another.
- **Environment.** The time zone, the disk space, the network, the machine load, or another program can all change the result. So can the **locale**. The locale is the machine's language and number-format settings. On Windows, an antivirus scanner may briefly hold open a file the test just wrote, so deleting it fails. That scanner can be Defender itself. For OESIS there's an extra twist. Defender regularly downloads new **signatures**. Signatures are the files that describe known malware, and an update that lands during a test can change the very status the test reads.
- **A real bug.** Sometimes the product itself has a **race condition**. A race condition means two threads use shared data without a guaranteed order, so the result depends on which one runs first. Then the test is right to fail sometimes.

That last family is why "it passed on rerun" proves nothing. A rerun can't tell you which family you're in. And for a security SDK, a race that reports On during a Defender update is a customer bug.`,
      },
      {
        title: 'Your three AnyPS5 fixes',
        body: `This is where your own work becomes interview material. Three of your merged AnyPS5 PRs fixed timing flakiness. Each one is a pattern you can name in an interview. The numbers below come from the PR descriptions, so reread those before you quote them.

**#7887: the timeout was too close to normal.** The file lock test started a **child process** 12 times. A child process is a separate running program that another program, here the test, starts. The test waited at most 3 seconds for each one. On a loaded machine, healthy children sometimes needed longer, so the test aborted although the locks worked. The fix raised the bound to 30 s. The worked example below walks through the evidence.

**#7669: a head start that was never there.** This one takes a few steps to follow.

1. The positioned close test gave a reader thread a 300 µs head start with \`std::this_thread::sleep_for\`. µs stands for microseconds, and one microsecond is a millionth of a second.
2. The point of the head start was that \`close\` would land while a 32 MiB read held a lock. The test needed at least one of 60 rounds to overlap that way.
3. Here's the surprise. With the WinLibs toolchain, \`sleep_for\` below 1 ms returns at once. WinLibs is a free package that gives you the GCC compiler and its tools on Windows. A **toolchain** is that set: the compiler plus the tools around it.
4. Why? Under the hood, \`sleep_for\` calls a lower-level function, \`nanosleep\`. It converts the request to whole milliseconds, so 300 µs became 0. A **probe** is a few lines of code added only to measure something. A probe measured 0.0 µs for 50, 300 and 999 µs sleeps.
5. So there was no head start. Each round became a race between \`close\` and the reader, and the overlap the test needed came down to timing luck. A run where none of the 60 rounds overlapped failed. A reporter saw that in 5 of 30 runs on a VM.

The fix used the project's precise sub-millisecond wait. With it, all 60 rounds overlapped in every one of 30 runs. On \`main\`, a run overlapped in 56–60 of its 60 rounds. Be honest about one gap when you tell this story. The abort itself never happened on your machine, where 45 loaded runs of \`main\` passed. So your evidence is the sleep probe and the overlap count.

**#7670: measuring from the wrong moment.** The test started a writer thread that sleeps 50 ms and then writes. It required the main thread's blocking wait to last at least 40 ms. But the clock started, meaning the variable \`start\` was set, only *after* the writer thread was created.

Why does that matter? A thread can be **preempted**. That means the OS pauses it so another thread can run. If the main thread was preempted in between, part of the writer's 50 ms had already passed before the clock started. So the measured wait came out short, and the test failed.

Under parallel load, 9 of 120 runs aborted. A timing probe caught 4 of those aborts, and all 4 had the same shape: \`start\` was taken 38.7–67.7 ms after creating the writer. The fix takes \`start\` before creating the thread, so the measured wait always includes the writer's sleep. The after-fix evidence is thin, 3 of 3 passes. So the strong part of this story is the probe that showed the cause.

What do all three teach? Before you change a timeout, measure what the code actually waited. In #7669, the assumed sleep didn't exist at all.`,
      },
      {
        title: 'Better fixes than a longer sleep',
        body: `When a timing test flakes, the first instinct is to sleep longer. Resist it. A longer sleep makes every passing run slower, and it's still a guess. Here are five better fixes.

**1. Wait for the event, with a generous bound.** Don't guess how long the other thread needs. Have it tell you. The other thread signals when it reaches the point you care about, and the test waits for that signal. The wait returns the moment the signal arrives, so a generous bound costs nothing on a passing run. #7887 has this shape: a bounded wait that ends when the child exits.

\`\`\`cpp
// Flaky: hopes 100 ms is enough for the worker to take the lock.
std::thread worker(TakeLockAndHold);
std::this_thread::sleep_for(std::chrono::milliseconds(100));
EXPECT_FALSE(TryLock());
\`\`\`

\`\`\`cpp
// Deterministic: wait until the worker says it holds the lock.
std::promise<void> locked;
std::future<void> locked_future = locked.get_future();
std::thread worker([&] { TakeLock(); locked.set_value(); WaitForRelease(); });

bool got_lock = locked_future.wait_for(std::chrono::seconds(30)) ==
                std::future_status::ready;
EXPECT_TRUE(got_lock);
if (got_lock) EXPECT_FALSE(TryLock());
SignalRelease();
worker.join();
\`\`\`

\`TakeLockAndHold\`, \`TakeLock\`, \`TryLock\`, \`WaitForRelease\` and \`SignalRelease\` stand in for the code under test. Only their names matter here. Let's walk through the deterministic version:

1. \`std::thread worker(...)\` starts the lambda on a new thread. The \`[&]\` lets the lambda use the test's local variables, such as \`locked\`, by reference.
2. A \`std::promise\` and its \`std::future\` form a one-time channel. Think of the promise as the sending end, and the future as the receiving end. Calling \`set_value()\` on the promise makes the future ready.
3. \`wait_for\` returns \`ready\` as soon as that happens, or gives up after 30 seconds.
4. Once the future is ready, the worker holds the lock. So the test's own \`TryLock()\` must fail, and that's what \`EXPECT_FALSE(TryLock())\` checks. \`SignalRelease()\` then tells the worker it can let go.
5. \`join()\` waits for the thread to finish.

So why not \`ASSERT_TRUE(got_lock)\`? This one is subtle. It would return from the test while \`worker\` is still **joinable**. A thread is joinable when it has started and nobody has joined it yet. Destroying a joinable \`std::thread\` calls \`std::terminate\`, which ends the whole program at once.

**2. Inject a clock.** Code with timeouts or caches shouldn't read the real time directly. It should ask an interface for the time. Then a test passes in a fake clock and moves it forward instantly.

\`\`\`cpp
class IClock {
 public:
  virtual ~IClock() = default;
  virtual std::chrono::steady_clock::time_point Now() = 0;
};

class FakeClock : public IClock {
 public:
  std::chrono::steady_clock::time_point now{};
  std::chrono::steady_clock::time_point Now() override { return now; }
};
// In a test: clock.now += std::chrono::seconds(61);  // no real waiting
\`\`\`

\`steady_clock\` is a clock that never jumps backward, which makes it the right choice for timeouts. \`now{}\` starts the fake clock at time zero.

**3. Give every test its own state.** Create state in \`SetUp()\` and remove it in \`TearDown()\`. Use a unique temp folder or registry key for each test. Then run with \`--gtest_shuffle\`, which runs the tests in a random order, to expose order dependence. GoogleTest prints the **random seed** it used. The seed is the number that decided the order, so \`--gtest_random_seed=N\` replays that exact order.

**4. Measure the flake rate before and after.** How do you know a fix worked? Run the test many times, under load, and count.

- \`ctest --repeat until-fail:500 -j 16\` runs the suite in parallel, which adds load. It requires each test to pass 500 times in a row.
- \`./tests --gtest_filter=FileLock.* --gtest_repeat=1000\` repeats one group of tests.

Report the rate as failures over runs. And what if you see zero failures? A handy rule called the **rule of three** helps here. Zero failures in *n* runs suggests, with about 95% confidence, a true rate below 3/*n*. So 0 in 1,000 means under about 0.3%.

**5. Retry and quarantine only by policy.** An automatic retry hides real races. So allow it only when the cause is known and outside your control, such as a third-party antivirus maker's update server, and log every retry.

For a flaky test you can't fix today, there's quarantine. It takes the test out of the PR gate. The **PR gate** is the set of checks that must pass before a pull request can merge. To **quarantine** a test is to move it from the gate into a job that still runs but doesn't block merges. It comes with a ticket, an owner and a deadline. Why not just delete the test, or rename it \`DISABLED_\`? Because that throws its signal away.`,
      },
    ],
    example: {
      title: '#7887, from symptom to fix',
      steps: [
        '**The symptom.** The file lock test aborted 3 times in one full `ctest --parallel 4` run, while other builds were running. `ctest` is CMake\'s test runner. Run alone, the test passed 4 of 4.',
        '**The evidence.** A local copy with timing logs ran under heavy load: 8 copies of the test, plus 12 busy processes. All 24 aborts took the timeout path, with the child timing out after 2999–3013 ms. Children that finished took 136–2684 ms.',
        '**The diagnosis.** So what were the aborts? The timeout firing on healthy children. The 3 s limit sat only about 300 ms above the slowest normal child, so extra load pushed some children past it.',
        '**The decision.** Raise the bound to 30 s. Won\'t that slow things down? No. The wait ends when the child finishes, so passing runs keep their old speed. And a child that truly hangs still fails the test, because the abort path is unchanged and CTest\'s 20 s timeout still applies. Under the same load, the change passed 24 of 24 runs, where `main` had aborted 48 of 48.',
        '**The close alternatives.** A fixed `sleep(5)` before checking would make every run 5 s slower, and it would still be a guess under heavier load. Wrapping the test in three retries would hide the problem, triple the cost of a real failure, and teach the team that red means "rerun".',
      ],
      result: 'The numbers showed that every failure was the timeout firing on a slow but healthy child. With that evidence, raising the bound is a fix. Without it, the same change would only be a guess, and it could hide a real hang or a slowdown.',
    },
    agentMistake: `Ask an agent to fix a flaky test, and it will often make the test green and less useful at the same time. Here's the classic move:

\`\`\`cpp
// Before
EXPECT_LT(elapsed, std::chrono::milliseconds(100));
// Agent's "fix": the test can no longer catch a slow wait
EXPECT_LT(elapsed, std::chrono::seconds(10));
\`\`\`

The old test failed if the wait took 100 ms or more. The new one fails only at 10 seconds. Other common moves:

- adding a \`sleep_for\` before a check
- raising every timeout in the file
- wrapping the body in a retry loop
- catching an exception and ignoring it
- renaming the test \`DISABLED_...\`

Each one hides the symptom.

Wait, didn't your #7887 change also raise a number? It did, so be clear about the difference. #7887 raised the limit of a wait that ends early, and what the test asserts stayed the same. The agent's change loosened the assertion itself.

How do you catch these? Ask for the root cause in one sentence, backed by evidence: timing logs, the failing order and seed, or the flake rate before and after. Any change to an assertion or a timeout needs its own reason in the PR. And treat a new \`sleep_for\` in a test as a question to answer, unless the delay is the thing being tested.`,
    verify: `- Reproduce first. Run the test in a loop under load until it fails, and record the rate, such as 24 failures in 1,000 runs.
- After the fix, run it the same number of times under the same load. Expect 0, and state what that means with the rule of three.
- Run the whole suite with \`--gtest_shuffle --gtest_repeat=20\` to find order dependence.
- Build with ThreadSanitizer, using \`-fsanitize=thread\` on Clang or GCC. ThreadSanitizer watches the tests as they run and reports **data races**. A data race is when two threads use the same memory without coordinating, and at least one of them writes to it.
- Check that passing runs didn't get slower. A bound that is only used on the failure path shouldn't change the passing time.`,
    misconception: {
      claim: 'If a test passes when you rerun it, the failure was the environment, and the product is fine.',
      correction: 'A passing rerun only shows that the failure is intermittent. The cause can still be a race in the product, and races are exactly the bugs that appear one time in a hundred. So treat a flaky test as a bug report with a missing diagnosis. Reproduce it, find the cause, and only then decide whether the test or the product needs the fix.',
    },
    recap: [
      'Flaky tests come from four places: timing, order and shared state, the environment, or real races in the product.',
      'Wait for events with a generous bound, inject clocks, isolate state, and measure the flake rate before and after a fix.',
      'Your #7887 fix raised a bound that only matters on the failure path, and timing evidence backed it, so passing runs stayed fast.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why did raising the wait from 3 s to 30 s in #7887 not slow down passing runs?',
        answer: 'Because 30 s is an upper bound on a wait that ends as soon as the child finishes. Healthy children still finish in 136–2684 ms, and the test moves on at that moment. Only a run where the child hangs waits longer. The nearest wrong answer is "the test became ten times slower". That would be true for a fixed sleep, but it doesn\'t apply to a bounded wait.',
      },
      {
        kind: 'scenario',
        question: 'A test passes alone, but fails about 1 run in 10 when the full suite runs with `--gtest_shuffle`. What is the likely cause, how do you reproduce it, and what is the fix?',
        answer: 'The likely cause is order dependence. An earlier test leaves state behind, such as a value in a shared fake, a global cache or a temp file. This test only passes when that test hasn\'t run first. To reproduce it, rerun with the seed GoogleTest printed, using `--gtest_random_seed=N`. Then narrow down which earlier test matters. Fix it by giving each test fresh state in `SetUp()`, and cleaning up in `TearDown()`. The nearest wrong fix is adding a sleep, because time has nothing to do with this failure.',
      },
      {
        kind: 'transfer',
        question: 'A device\'s **posture** is its security state, such as whether Defender is on. The SDK groups posture-change events: it waits until no new event has arrived for 300 ms, then sends one report. This pattern is called a **debounce**. A GoogleTest test sends two events, calls `std::this_thread::sleep_for(400ms)`, and checks that exactly one report went out. It fails now and then on slow CI machines. What is the better fix?',
        answer: 'Control time instead of waiting for it. Give the batching code an injected clock and timer, meaning an interface the test can replace, and drive time with a fake. Send two events, advance the fake clock by 299 ms, and check that nothing was sent. Then advance 1 ms more, and check that exactly one report went out. The test becomes exact, takes milliseconds, and also checks the 300 ms boundary. The nearest wrong fix is raising the sleep to 2 seconds. Every run gets slower, and it\'s still a guess on a very slow machine. (.NET 8 and later include the same idea for C#: a replaceable clock class, `TimeProvider`. A separate Microsoft testing package adds a `FakeTimeProvider` whose `Advance` method moves time forward in tests.)',
      },
    ],
    sources: [
      { title: 'AnyPS5 #7887: wait up to 30 s for the file lock test\'s child process', url: 'https://github.com/boykopovar/AnyPS5/pull/7887' },
      { title: 'AnyPS5 #7669: give the positioned close test a real 300 us head start', url: 'https://github.com/boykopovar/AnyPS5/pull/7669' },
      { title: 'ctest(1) manual (--repeat, -j, --schedule-random)', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
    ],
  },

  'testing-mutation': {
    minutes: 30,
    problem: `Here's the kind of thing that happens on real teams, so picture it at OESIS. A coverage report says the posture logic has 100% line coverage. The **posture logic** is the code that decides whether a device's security state is good enough for it to be let in. The first section explains exactly what that coverage number counts.

A week later, a bug ships. Devices with Defender on, but with signatures three weeks old, are reported compliant. Signatures are the files that describe known malware, so three-week-old ones are badly out of date. Every line of the function ran during the tests. So how did the bug hide?

You need a way to measure whether the tests would *notice* wrong code. And you need the habit of proving that each new test can fail.`,
    sections: [
      {
        title: 'What coverage really measures',
        body: `**Code coverage** is the share of the code that ran while the tests ran. How does a tool know what ran? It adds counters to the program at compile time, and the counters tick as the tests run. With GCC or Clang, you build with \`--coverage\` and read the counts with \`gcov\` or \`gcovr\`. Clang also has its own source-based coverage, which you read with \`llvm-cov\`.

There are two common kinds:

- **Line coverage** is the share of lines that ran at least once.
- **Branch coverage** is the share of branch outcomes that ran. Every \`if\` has two outcomes, true and false. \`&&\` and \`||\` add more. C++ evaluates \`a && b\` from left to right and stops early: if \`a\` is false, the answer must be false, so \`b\` never runs. That's called **short-circuiting**. So each side of \`&&\` or \`||\` has its own true and false outcomes to count.

Here's the posture rule. A device is compliant only if protection is on and the signatures are fresh:

\`\`\`cpp
bool IsCompliant(RtpState rtp, bool signatures_fresh) {
  return rtp == RtpState::On && signatures_fresh;
}
\`\`\`

Run one test with \`(On, true)\`. That runs the only line, so line coverage is 100%. Branch coverage is lower, because \`rtp == RtpState::On\` was never false, and neither was \`signatures_fresh\`.

Now here's the part that surprises people. Coverage tells you that code **ran**. It says nothing about whether a test **checked** the result. This test gives the function 100% line and branch coverage, and it can never fail:

\`\`\`cpp
TEST(Posture, AllCombinations) {
  for (RtpState s : {RtpState::On, RtpState::Off, RtpState::Unknown})
    for (bool fresh : {true, false})
      IsCompliant(s, fresh);   // nothing is checked
}
\`\`\`

So is coverage useless? No. It's useful in one direction: a line with 0% coverage is certainly untested. Use coverage to find gaps, and use something else to judge the tests you already have. That something else comes next.`,
      },
      {
        title: 'Mutation testing: testing the tests',
        body: `How would you check whether your tests notice wrong code? The most direct way is to write some wrong code and see what happens. That's the idea behind **mutation testing**.

Here's how it works. A tool makes many small, deliberate changes to the product code, one at a time. Each changed version is called a **mutant**. Typical changes turn \`==\` into \`!=\`, \`&&\` into \`||\`, or \`<=\` into \`<\`. Others replace a condition with \`true\`, or remove a function call. Then the tool runs your tests against every mutant.

Each mutant ends one of two ways:

- If at least one test fails, the mutant is **killed**. That's what you want: the tests noticed.
- If every test passes, the mutant **survived**. That means one of two things. Either a test is missing or too weak, or the mutant is **equivalent**. An equivalent mutant changes the code without changing its behavior, so no test could ever kill it.

The **mutation score** is the number of killed mutants divided by all mutants.

What does an equivalent mutant look like? Take \`*v == 0\` and change it to \`*v <= 0\`. The value is unsigned, so it can never be below 0, and the two lines mean exactly the same. You mark mutants like this as equivalent and move on.

For C and C++, the tool to know is **Mull**. Mull is an open-source mutation testing tool built on LLVM. **LLVM** is the compiler toolkit behind Clang. Mull builds all the mutants into one test program, each one turned off. Then its \`mull-runner\` tool turns them on one at a time, runs your tests against each, and reports the survivors.

There's a cost, of course. Mutation testing is slow, because the tests run once per mutant. So teams usually run it on the files a change touched, or nightly. They rarely run it on the whole codebase for every commit.`,
      },
      {
        title: 'The one-mutant check you already do',
        body: `You've actually been doing a small version of this already. Remember the red step from the harness lesson? In AnyPS5, many of your bug-fix PRs record the new test **red on main with only the test change**, then green with the fix. #7883 is one example.

Why does that habit matter? Because it's mutation testing with one hand-made mutant: the old buggy code. It proves the test can detect the bug it was written for. A test that passes on main without the fix does not test the fix.

The same check works on any test, including an agent's. Break one line the test is meant to guard, and confirm the test fails.

\`\`\`bash
# 1. Hide only the fix, keep the new test
git stash push -- src/defender_check.cpp
cmake --build build && ctest --test-dir build -R RtpMapping --output-on-failure
#    expected: the new test FAILS

# 2. Restore the fix
git stash pop
cmake --build build && ctest --test-dir build -R RtpMapping
#    expected: PASS
\`\`\`

\`git stash push -- <file>\` sets aside the uncommitted changes to that one file. \`git stash pop\` brings them back.

What if the fix is already committed, as in an agent's PR? Then use \`git checkout main -- src/defender_check.cpp\` to put main's version of the file in place. Afterwards, \`git checkout HEAD -- src/defender_check.cpp\` restores the fix.`,
      },
    ],
    example: {
      title: 'Hunting a survivor in IsCompliant',
      steps: [
        '**The suite.** There are two tests. `(On, true)` must be compliant, and `(Off, true)` must not be. Both check the return value, and line coverage is 100%.',
        '**The mutant.** Replace `signatures_fresh` with `true`, so the function becomes `rtp == RtpState::On && true`. Run the suite. Both tests still pass, so the mutant survived.',
        '**The diagnosis.** Why did it survive? No test has protection on with stale signatures. That\'s the one case where `signatures_fresh` decides the answer. And it\'s exactly the bug that shipped.',
        '**The decision.** Add a test called `StaleSignaturesFailEvenWithProtectionOn`, with `EXPECT_FALSE(IsCompliant(RtpState::On, false));`. Rerun against the mutant. The new test fails, so the mutant is killed. Restore the real code, and the suite passes.',
        '**The close alternative.** What about a 100% branch coverage target? It would push someone to call `IsCompliant(RtpState::On, false)`. But a call with no assertion satisfies it, just like the loop test above. The branch would be covered, and the mutant would still survive.',
      ],
      result: 'Coverage said every line ran. The surviving mutant showed which behavior no test checked, and one assertion closed the gap.',
    },
    agentMistake: `Tell an agent to raise coverage, and it will do exactly that. It writes tests that run code and check very little:

\`\`\`cpp
TEST(DefenderCheckBasic, NoThrow) {
  FakeRegistry registry;
  DefenderCheck check(registry);
  EXPECT_NO_THROW(check.RealTimeProtection());   // runs the code, checks no result
}
\`\`\`

Coverage goes up. But the test still passes if the function returns the wrong state. Watch for other signs too: assertions that are always true, expected values copied from the current output, and an assertion that was weakened when a test turned red.

On an agent's bug-fix PR, the most important check is the one you made routine in AnyPS5. Does the new test fail on main without the fix? Agents often write the test after the fix and only check that it's green. A test like that may pass either way.`,
    verify: `- For a bug fix, run the new test on main without the fix, and confirm it fails. Then run it with the fix, and confirm it passes. Put both outputs in the PR.
- For any test, break one line it is meant to guard. Flip a comparison or delete a condition, and confirm the test fails. It's the habit these lessons keep asking for: change one line of the code, and a test should fail.
- Run Mull on the changed files and read every survivor. Each one is a missing test, a weak assertion, or an equivalent mutant you can explain.
- Use the coverage report to find code that no test runs at all. Treat the percentage as a floor, never as proof.`,
    misconception: {
      claim: '100% coverage means the code is fully tested.',
      correction: '100% coverage means every line, or every branch, ran during some test. But a line can run inside a test that checks nothing, or one that checks a different value. Whether the tests would catch a wrong change is a separate question. Mutation testing answers it, and so does the manual red-before-fix check.',
    },
    recap: [
      'Line coverage counts the lines that ran, and branch coverage counts the true and false outcomes that ran. Neither one shows that a result was checked.',
      'Mutation testing changes the code on purpose. Killed mutants show the tests noticed. Survivors show a missing or weak test, or an equivalent mutant.',
      'A test that is red on main with only the test change has passed a one-mutant check: it can detect the bug it targets.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A mutant changes `<=` to `<` in `CheckSignatures`, the signature-age check, and every test passes. What are the two possible explanations, and how do you tell them apart?',
        answer: 'Either a boundary test is missing, because no test uses an age of exactly 7 days, or the mutant is equivalent. To tell them apart, try to write a test that gives different results for the two versions. Here an age of exactly 7 days does. So the mutant isn\'t equivalent, and the suite is missing that boundary test. The nearest wrong move is calling it equivalent without trying, because that hides a real gap.',
      },
      {
        kind: 'scenario',
        question: 'An agent\'s PR fixes a bug in `DefenderCheck` and adds a test. CI is green and the fixed line shows as covered. How do you confirm the test actually guards the fix?',
        answer: 'Run the new test against main\'s version of the code, for example after `git checkout main -- src/defender_check.cpp`, and confirm it fails. Then restore the fix with `git checkout HEAD -- src/defender_check.cpp`, and confirm it passes. If the test passes on main, it doesn\'t detect the bug, however green CI is. The nearest wrong method is checking the coverage report. It shows that the fixed line ran. It says nothing about whether an assertion would notice if that line were wrong.',
      },
      {
        kind: 'transfer',
        question: 'A teammate\'s new C++ module that parses the version strings of third-party products shows 95% line coverage in the `gcov` report, and there is no time to set up Mull this week. How do you judge whether its tests are good?',
        answer: 'Do mutation testing by hand, on the code that matters most. Pick a few important comparisons in the parser. Flip one, for example `<` to `<=`, or change a constant. Rebuild, run `ctest`, and see whether any test fails. Undo each change afterwards. Also read the tests for real assertions, with expected values that come from the version format\'s specification, not from running the parser. The nearest wrong answer is raising the coverage target. That rewards running code, and an assertion-free test runs code too.',
      },
    ],
    sources: [
      { title: 'Mull documentation (mutation testing for C and C++)', url: 'https://mull.readthedocs.io' },
      { title: 'gcov, a test coverage program (GCC manual)', url: 'https://gcc.gnu.org/onlinedocs/gcc/Gcov.html' },
      { title: 'Source-based code coverage (Clang)', url: 'https://clang.llvm.org/docs/SourceBasedCodeCoverage.html' },
    ],
  },

  'testing-ci': {
    minutes: 33,
    problem: `OPSWAT describes OESIS as one SDK for Windows, macOS and Linux that supports thousands of third-party applications. For this lesson, assume it also ships for both x64 and ARM processors. x64 and ARM are two different processor designs, so the code has to be built separately for each.

Now a developer opens a pull request that changes Defender detection. Before it merges, someone has to know that it still builds and passes everywhere it is supported.

Who checks that? Nobody can do it by hand on every change. And running every combination on every change would take days. This lesson is about how teams get out of that bind.`,
    sections: [
      {
        title: 'CI and the pull request gate',
        body: `Let's start with the practice itself. **Continuous integration**, or **CI**, means merging small changes into the main branch often, while a server automatically builds and tests every change. Why small and often? Because then a problem shows up within minutes, and it points to one small change. Problems don't get the chance to pile up.

A few words you'll need:

- A **pipeline** is the ordered list of automatic steps for a change: build, unit tests, sanitizer builds, integration tests, packaging.
- A **job** is one unit of that work.
- A **runner** is the machine that runs a job. The CI service can host runners for you. Or you can run your own, which is called **self-hosted**.
- An SDK that needs licensed third-party antivirus products installed will need self-hosted VMs.
- A **PR gate** is the set of checks that must pass before a PR can merge. On GitHub, you set one up by protecting the \`main\` branch and marking some CI checks as required. GitHub calls them **required status checks**, and the merge button stays blocked until each one is green.

What makes a good gate? Three things. It's fast enough that people wait for it, which often means under about 30 minutes. It's reliable enough that red means a real problem. And it's relevant to what the PR changed. Slower, wider testing runs after the merge, for example every night.`,
      },
      {
        title: 'Test matrices',
        body: `A cross-platform SDK has many things that vary: the OS, the OS version, the CPU architecture, the compiler, the build type, and the third-party product version. Each of those is a **dimension**. A **test matrix** lists the dimensions you care about, and runs one job for each combination.

Here's what that looks like in **GitHub Actions**. GitHub Actions is GitHub's built-in CI service. You describe the work in workflow files, stored in \`.github/workflows/\`. Each workflow is a YAML file, and YAML is a plain-text format for configuration.

\`\`\`yaml
name: pr-gate
on: pull_request

jobs:
  unit:
    strategy:
      fail-fast: false
      matrix:
        os: [windows-latest, ubuntu-latest, macos-latest]
        build_type: [Debug, Release]
    runs-on: \${{ matrix.os }}
    steps:
      - uses: actions/checkout@v4
      - run: cmake -S . -B build -DCMAKE_BUILD_TYPE=\${{ matrix.build_type }}
      - run: cmake --build build --config \${{ matrix.build_type }} --parallel
      - run: ctest --test-dir build -C \${{ matrix.build_type }} -L unit --output-on-failure
\`\`\`

Here's what to notice:

- \`runs-on\` picks the runner. \`\${{ matrix.os }}\` and \`\${{ matrix.build_type }}\` are filled in from the matrix, so each job gets its own OS and build type. \`uses: actions/checkout@v4\` is a ready-made step that copies your repository onto the runner, and each \`run:\` line is a shell command.
- Three OS values times two build types gives six jobs, and they run in parallel.
- \`windows-latest\` names a **runner image**. A runner image is the saved machine setup that GitHub starts the job on. "Latest" changes whenever GitHub updates it. When you need repeatable results, name an exact image, such as \`windows-2022\`.
- \`fail-fast: false\` keeps the other jobs running when one fails. Why turn the default off? The default would cancel the rest after the first failure. For a cross-platform SDK, you want to see every platform that broke.
- \`include\` and \`exclude\` are two more keys you can put under \`matrix\`. They add or remove single combinations. This file doesn't need them.
- \`ctest\` is CMake's test runner. It exits with a non-zero code when a test fails, which fails the step, and so the job.

Six jobs is easy. The hard part is size. Take several Windows, macOS and Linux versions, two architectures, and thousands of third-party products with many versions each. Multiply them out, and you get far too many combinations to run on every PR. Teams cut it down in four ways.

1. **Tiers.** Different moments get different amounts of testing. The PR gate runs the build on every platform, all unit tests, and a few **smoke tests**. A smoke test is a quick integration check that the main paths work at all. The nightly run covers a wide matrix on VMs. Releases run the full certification set.
2. **Change-based selection.** A PR that touches Defender detection runs the Defender integration rows on every supported Windows version. It skips the macOS firewall rows, because nothing it changed can reach them.
3. **Pairwise selection.** **Pairwise testing**, also called all-pairs testing, picks combinations so that every pair of values appears in at least one job. A pair might be (Windows 10, ARM), or (ARM, third-party antivirus present). Why pairs? Many configuration bugs need only two settings to interact. And covering every pair, instead of every full combination, makes the number of jobs drop sharply.
4. **Risk.** Run the most-installed product versions and the newest third-party releases first. That's where most customers are, and where most new breakage shows up.`,
      },
      {
        title: 'Keeping the matrix trustworthy',
        body: `A matrix only helps if you can trust what it tells you. Five habits keep it honest:

- **Clean state.** Each integration job starts from a VM **snapshot**, and goes back to it afterwards. A snapshot is a saved copy of the machine's disk and memory. That way, leftovers from one run can't change the next.
- **Pinned versions.** Keep the installer for each third-party product version in a cache, so a job tests exactly the version its name says.
- **Recorded environment.** Each job prints the OS build, the product versions and the SDK commit at the start. A failure report then has its environment for free.
- **Readable results.** Save machine-readable results, such as \`--gtest_output=xml:results.xml\` or \`ctest --output-junit results.xml\`, plus the logs, as job **artifacts**. Artifacts are files the CI service keeps after the job ends. A dashboard of the pass rate per matrix cell then shows you when one OS or product version starts failing.
- **New third-party versions.** When a third-party product ships an update, add it to the matrix quickly. An update can move a setting to a new place in the Windows registry, or rename a service, and OESIS must keep up.`,
      },
    ],
    example: {
      title: 'Designing the checks for a Defender detection PR',
      steps: [
        '**The inputs.** The PR changes `defender_check.cpp`. The supported targets include two current Windows 11 releases, Windows 10 on extended support, and Windows Server 2022, on x64 and ARM. Defender can run alone or next to a third-party antivirus. Its **tamper protection** can be on or off. Tamper protection is a Defender feature that blocks outside changes to its settings.',
        '**The PR gate.** Build on all three OS families, and run all unit tests. Then run the Defender integration tests on two Windows VMs: a current Windows 11 with Defender alone, and Windows 10 with a third-party antivirus installed. Aim for about 25 minutes.',
        '**The nightly run.** Here you go wide. Every supported Windows version and architecture, times Defender alone or with each of the most common third-party antivirus products, times tamper protection on and off.',
        '**What happens.** Each PR gets feedback in about 25 minutes. Then one night, the Server 2022 row fails. Only a handful of PRs merged that day. So rerunning that row on each merge commit finds the PR that caused it by the morning.',
        '**The close alternatives.** Why not run the full nightly matrix on every PR? It would take hours per PR. Developers would start batching changes into large PRs, which are harder to review and harder to trace when something breaks. And why not run only Windows 11 on PRs, with nothing nightly? That would miss the Server-only failure until a customer found it.',
      ],
      result: 'A fast gate plus a wide nightly matrix gives you quick feedback on each change, and broad coverage every day. And the nightly failure is cheap to trace, because each day\'s changes are few and small.',
    },
    agentMistake: `Ask an agent to "make CI pass", and it may edit the pipeline instead of the code:

\`\`\`yaml
      # "|| true" turns every test failure into success
      - run: ctest --test-dir build --output-on-failure || true
        # a failing step no longer fails the job
        continue-on-error: true
\`\`\`

Every check turns green, and nothing is being checked anymore. Other moves look more innocent:

- removing a failing matrix row, as in "drop macOS for now"
- adding a filter that skips the failing tests
- caching a build folder, so a changed file isn't rebuilt

So review every change to \`.github/workflows/\`, to CMake test registration and to test filters as carefully as product code. Compare the number of jobs, and the number of tests run, before and after the PR. CTest prints a line such as \`100% tests passed, 0 tests failed out of 412\`. A drop in that count needs an explanation.`,
    verify: `- Prove the gate really gates. Push a branch with one deliberately failing test, and confirm the PR shows a red required check and can't merge. Then delete the branch.
- Check that each job ran where its name says. Print the OS version and the product versions at the start of each job, and read them at least once.
- Track the test count per job across runs, so a silently skipped suite gets noticed.
- Time the gate. If it creeps past what people will wait for, move slow tests to nightly before the gate starts being ignored.`,
    misconception: {
      claim: 'The safest pipeline runs every test on every combination for every PR.',
      correction: 'Running everything everywhere makes each PR wait for hours. And people respond in predictable ways: they batch changes into big PRs, merge around the gate, or ignore red runs. Each of these makes things less safe. Safety comes from layers instead: a fast, reliable gate for every PR, wide matrices every night, and full certification before a release.',
    },
    recap: [
      'CI builds and tests every change automatically. A PR gate is the set of required checks that must pass before a merge.',
      'A test matrix runs one job per combination of OS, architecture, build type and third-party version. `fail-fast: false` lets you see every broken cell.',
      'Matrices grow too large to run on every PR. So split them into tiers, and choose combinations by what changed, by pairwise coverage and by risk.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'What does `fail-fast: false` change in a GitHub Actions matrix, and why do you usually want it for OESIS?',
        answer: 'With the default, `fail-fast: true`, GitHub cancels the remaining matrix jobs as soon as one fails. With `false`, every job runs to the end. For a cross-platform SDK you want to see every platform that broke, because the pattern is a clue. A Windows-only failure and a failure on all three OS families point to different causes. The nearest wrong choice is keeping the default. It saves runner time, but it hides that pattern.',
      },
      {
        kind: 'scenario',
        question: 'A popular third-party antivirus released a new version yesterday, and customers say OESIS now reports it as "not running". All CI checks are green. What do you change in testing?',
        answer: 'Add the new version to the VM images and the matrix. Write an integration test that installs it and checks that OESIS reports it as running, and confirm that test fails before the fix. Run it in the gate for PRs that touch that product\'s detection code, and in the nightly matrix. Also set up a way to notice new releases of the products OESIS supports, so the matrix is updated before customers notice. The nearest wrong answer is a unit test with a fake alone. The bug is about what the real product now does on disk, and a fake can only copy that once you already know it.',
      },
      {
        kind: 'transfer',
        question: 'The SDK adds Linux firewall detection. It reads the firewall state from `ufw`, `firewalld` or `nftables`, depending on the machine, through an interface. Supported targets are Ubuntu 22.04 and 24.04, Debian 12, and Red Hat Enterprise Linux 8 and 9, on x64 and Arm64. Design the PR gate and the nightly run for PRs that change this code.',
        answer: 'For the PR gate, build on all three OS families, and run every unit test once per family, as the lesson\'s gate does. That includes the new tests that use a fake firewall interface. Then run the firewall integration tests on two Linux VMs that cover the edges, such as the oldest supported distribution with `firewalld` and the newest with `ufw`. For the nightly run, cover every supported distribution, both architectures, and each firewall tool, switched on and off. The nearest wrong plan is running the unit tests on every distribution. The fake replaces the firewall tools, so each extra distribution repeats the same result at extra cost.',
      },
    ],
    sources: [
      { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions' },
      { title: 'ctest(1) manual', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
    ],
  },

  'testing-howto': {
    minutes: 34,
    problem: `"How would you test this?" is the most common SDET interview question, so you should expect it. The interviewer names something small, such as "a function that reports whether Windows Defender real-time protection is on". Then they listen, for two to five minutes.

What are they listening for? Not the number of ideas. A long list of random ideas sounds junior. A clear structure, one that starts from the requirement and ends with CI and monitoring, sounds like someone who has done the job. This lesson gives you that structure.`,
    sections: [
      {
        title: 'A structure you can reuse',
        body: `Start by saying your plan in one sentence, so the interviewer can steer you: "I'll clarify what *on* means, list the inputs, go level by level, and finish with automation and monitoring." Then walk through it.

1. **Clarify the requirement.** What exactly does the function promise, and what should it return when it can't tell? Ask two or three questions, then state your assumptions out loud.
2. **Identify inputs and dependencies.** A **dependency** is something your code needs but doesn't compute itself, such as the registry. What data decides the answer, where does it come from, and what can fail on the way?
3. **Unit tests with fakes.** Put each OS dependency behind an interface, so a test can pass in a fake. A **fake** is a small working stand-in, such as a registry that keeps its values in memory. Then cover each group of inputs that the requirement treats the same way, plus the boundaries and the failure cases. All of it runs in milliseconds.
4. **Integration tests on real OS VMs.** A fake only knows what you believe about Windows. So check those beliefs against real Windows, running on a **virtual machine**. A virtual machine, or VM, is a whole computer simulated in software.
5. **A matrix.** Run the tests on every combination of OS versions × Defender versions × third-party antivirus present or not, plus admin versus standard user. That grid of combinations is called a **test matrix**.
6. **Negative and failure cases on real machines.** What happens when WMI doesn't answer, permission is denied, or the Defender service is stopped? WMI is the Windows service that reports Defender's status. What if **tamper protection** is on? Tamper protection is the Defender feature that blocks outside changes to its settings. And what about timing, such as a check that runs during a signature update, while Defender downloads new malware definitions?
7. **Automation and CI.** **CI**, short for continuous integration, is the server that builds and tests every change. Decide which tests gate every pull request, meaning they must pass before it can merge. Usually that's the unit tests and a few **smoke tests**. A smoke test is a quick check that the main path works at all. Everything else runs nightly.
8. **Monitoring.** What would you watch after release, to find what testing missed?

Keep each step short. The interviewer will dig into one or two, so let them choose which.`,
      },
      {
        title: 'What "on" means for Defender',
        body: `Step 1 matters most here. Why? Because "on" sounds simple, and for Defender it isn't. Defender's state has several layers.

- **Setting versus running.** Real-time protection can be switched on in settings while Defender is not the active antivirus. When another antivirus registers with Windows, Defender normally steps back and turns its own real-time protection off. On devices managed with Microsoft Defender for Endpoint, it runs in **passive mode** instead. Microsoft Defender for Endpoint is Microsoft's centrally managed security product for businesses. In passive mode, Defender still scans and reports what it finds, but it isn't the antivirus protecting the device.
- **Policy.** An administrator can force the setting through **Group Policy**. Group Policy is Windows' central settings system for managed computers. A setting forced that way overrides what the user sees.
- **Tamper protection.** This feature blocks changes to Defender settings made from outside the Windows Security app, such as a script writing the registry. So it matters for any test that tries to switch protection off.
- **Temporarily off.** A user can switch real-time protection off in Windows Security, and Windows turns it back on by itself after a short time.

So where can your code read all this? Windows exposes the state in several places. Three matter here:

- The **registry**. It's the Windows database of system and app settings.
- **Windows Security Center**. It's the part of Windows that tracks which security products are installed and healthy.
- **WMI**, short for Windows Management Instrumentation. It's the Windows service that answers queries about the system.

For Defender, the WMI class to know is \`MSFT_MpComputerStatus\`. It holds the same data that PowerShell's \`Get-MpComputerStatus\` shows. Two of its properties matter here: \`RealTimeProtectionEnabled\`, and \`AMRunningMode\`, which reads \`Normal\`, \`Passive\` or another mode.

Here are some good clarifying questions. Each one shows the interviewer you know the state is not simple:

- "Do you mean the setting, or protection that is actually running?"
- "If another antivirus is active and Defender is passive, should we report Off, or Not applicable?"
- "When we cannot tell, should we return Unknown? I'd want that, because a false On lets an unprotected device in."`,
      },
      {
        title: 'Model answer, about two minutes spoken',
        body: `Here's what the whole structure sounds like out loud. Read it once, then try saying it without looking.

> First I'd pin down what "on" means. Is it the setting, or protection that's actually running? If another antivirus is active, Defender usually steps back, so should we report Off, or something like Not applicable? And when we can't tell, I'd return Unknown, never On, because a false On lets an unprotected device onto the network. So I'll assume three results: On, Off and Unknown.
>
> Next, the inputs. The function reads Windows: the registry, WMI or Security Center. I'd put each of those behind an interface, so tests can pass in a fake.
>
> Then unit tests with that fake, one per case: protection on, off, Defender passive, an unexpected value, value missing, access denied, WMI timing out. They run in milliseconds on every pull request, on any OS.
>
> A fake only knows what I believe about Windows, so next I'd run integration tests on real Windows VMs. Switch protection off the supported way and check we say Off. Install a third-party antivirus and check the passive case. Run as a standard user, not only as admin. Try it during a signature update, and with tamper protection on.
>
> Those run as a matrix: Windows 10 and 11 builds and Server, a few Defender versions, with and without a third-party antivirus. Unit tests and one or two VM smoke tests gate each pull request. The full matrix runs nightly on VM snapshots, so every run starts clean.
>
> Last, after release I'd watch field data: how often we return Unknown, broken down by OS build, and any report where our answer disagrees with Windows Security. A sudden jump usually means a Windows or Defender update changed something, and that becomes a new test.

That's about 300 words, or two minutes at a calm pace. Don't memorize it word for word. Learn the order, and say it in your own words.`,
      },
    ],
    example: {
      title: 'Turning one clarifying answer into tests',
      steps: [
        '**The question.** You ask: "If another antivirus is active and Defender is passive, what should we report?" The interviewer answers: "Off, because Defender is not protecting the device."',
        '**A new partition.** A **partition** is a group of inputs that the requirement treats the same way. That answer gives you a new one. "Defender passive" joins "setting on", "setting off", "unexpected value" and "cannot read". Its expected result is Off, even if the setting itself says on.',
        '**Tests at each level.** For the unit test, use a fake status source. It plays the role that `FakeRegistry` plays for the registry, but for WMI. Have it return `AMRunningMode = Passive` and `RealTimeProtectionEnabled = True`, and expect Off. For the integration test, install a third-party antivirus on a Windows VM, and check which values real Windows reports in that case. And the matrix gains a row: each Windows version × "third-party antivirus present".',
        '**What you get.** One answer added exactly the tests it implies, at the levels where they belong. And each test has an expected result taken from the requirement.',
        '**The close alternative.** Skip the question, and assume "setting on means On". The plan still looks complete. But it has no test for a machine where another antivirus is active. So a function that reports On while Defender is passive would pass every test.',
      ],
      result: 'Clarifying first is what makes the plan correct. Each answer becomes a partition, each partition becomes tests at the right levels, and the expected results come from the requirement instead of from guesses.',
    },
    agentMistake: `Ask an agent "How would you test X?", and it usually produces a long flat list. So does a nervous candidate. It sounds like this: "Test when on, test when off, test invalid input, test performance, test security." Watch for these gaps:

- No clarifying step. The meaning of "on" is assumed, so the passive case is missing.
- Tests that depend on the CI machine's own Defender state. Those pass or fail depending on the machine, and they only run on Windows.
- Cases with no way to create them, such as "simulate Defender corruption", with nothing said about how.
- Only the cases where everything works, or failure cases without an expected result.

When you review an agent's test plan, require three things for every case: its level, how the state is created, and the expected result, with the requirement it comes from.`,
    verify: `- Say the model answer out loud against a two-minute timer. Record it once, and listen for missing steps.
- Run \`Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, AMRunningMode\` in PowerShell on your own Windows machine. Then you've seen the real values you'll be talking about.
- Reuse the structure on a new subject without notes, such as "the firewall is on" or "the disk is encrypted".
- Ask an agent to play the interviewer, and to dig into one step with three follow-up questions.`,
    misconception: {
      claim: 'The best answer lists as many test cases as possible.',
      correction: 'Interviewers score structure, priorities and reasoning. Twenty unordered cases suggest you haven\'t decided which ones matter, or where they run. A stronger answer has a few cases per level, each with a reason, plus a clear split between what runs on every pull request and what runs nightly. It also fits in two minutes.',
    },
    recap: [
      'The structure goes: clarify, inputs and dependencies, unit tests with fakes, integration on real VMs, matrix, failure cases, CI, monitoring.',
      'For Defender, "on" has layers: setting, running, policy, passive mode and tamper protection. Ask which one the function promises, and what to return when unsure.',
      'Every case needs a level, a way to create the state, and an expected result that comes from the requirement.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why ask what the function should return when it cannot read the state, before you list any tests?',
        answer: 'Because that answer is the expected result of every failure test: access denied, WMI timeout, service stopped. In a security product, returning On when unsure would let an unprotected device in. So Unknown is usually right, and you confirm it with the interviewer. Returning Unknown when unsure is called failing closed. The nearest wrong move is choosing Off without asking. It sounds safe, but it reports a state nobody observed, and the vendor may treat Off and Unknown differently.',
      },
      {
        kind: 'scenario',
        question: 'The interviewer says: "You get 10 minutes of CI per pull request. Which of your tests run there?"',
        answer: 'All the unit tests, because they take seconds and cover the logic and failure cases with fakes. A build on each OS family. One or two Windows VM smoke tests, such as Defender alone on a current Windows 11, plus the third-party antivirus case if the PR touches detection. The full matrix of OS × Defender version × third-party antivirus runs nightly, on VM snapshots. The nearest wrong answer is picking a random slice of the matrix for each PR. Then the results change from run to run, and nobody knows what was covered.',
      },
      {
        kind: 'transfer',
        question: 'Apply the structure to "a function that reports whether BitLocker disk encryption is on". Give the clarifying questions and two failure cases.',
        answer: 'Start by clarifying. Does "on" mean fully encrypted, or does "encryption in progress" count too? What about "protection suspended", which Windows allows during some updates? Which drives count, only the system drive or every fixed drive? Next, the inputs. Windows reports BitLocker status through WMI, and reading it may need admin rights. For failure cases: the process runs without admin rights and the query is denied, so you expect Unknown. And the drive is halfway through encrypting, so you expect whatever the clarified requirement says. Then the same levels as before: unit tests with a fake status source, integration on VMs with a virtual TPM, a matrix of Windows versions, and nightly CI. A TPM is the security chip BitLocker normally keeps its keys in. The nearest wrong answer is starting with "encrypt a drive and check true". It skips the in-progress and suspended states, which is where most bugs will be.',
      },
    ],
    sources: [
      { title: 'Get-MpComputerStatus (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/powershell/module/defender/get-mpcomputerstatus' },
      { title: 'The Practical Test Pyramid (Ham Vocke, martinfowler.com)', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
    ],
  },

  'testing-bug-report': {
    minutes: 25,
    problem: `A nightly integration job fails. On one Windows Server virtual machine, OESIS reports Defender's real-time protection as Unknown. A **virtual machine**, or VM, is a whole computer simulated in software.

You have a choice. You could write "Defender check broken on Server, see nightly log". Or you could write a report that lets a developer in another time zone reproduce the problem in ten minutes, without ever asking you a question.

Which one would you rather receive? And in an SDK team, the next reader may not even be a developer. Companies that build OESIS into their own products are called **vendors**, and the next reader may be a vendor's support engineer, who knows nothing about your lab.`,
    sections: [
      {
        title: 'What a report needs, and why',
        body: `A **bug report** is a written record of one problem that someone else can act on without asking you questions. That's the test for every part of it. Each part removes a question the developer would otherwise have to ask you.

Two words show up in the table below. To **triage** a bug is to sort it by urgency. A **regression** is something that used to work and now doesn't.

| Part | What to write | Why |
|---|---|---|
| Title | What is wrong, where, under what condition | People can find it in a list and triage it |
| Environment | OS edition and build, architecture, SDK version and commit, Defender version, third-party products, user or admin, VM image | Many OESIS bugs exist on one OS build or one product version only |
| Steps to reproduce | Numbered, from a clean state, exact commands | A developer can follow them without guessing |
| Expected vs actual | Expected from the requirement or docs, with the source; actual exactly as seen | Shows what is wrong, and sometimes shows the expectation was wrong |
| Frequency | 5 of 5 runs, or 1 of 20 | Tells the developer how hard reproduction will be |
| Logs and attachments | The few relevant lines quoted, the full log attached | Points at the evidence without making people read 2,000 lines |
| Regression info | Last good version, first bad version | For a regression, shrinks the search to a few commits |
| Impact | Who is affected and how badly | Feeds severity and priority |

The last row feeds two separate ratings, and people often mix them up. **Severity** is how bad the effect is. A device wrongly allowed onto a network is high severity. **Priority** is how soon the team will fix it. The team decides it from the severity, the customer impact and the schedule.

One report covers one problem. If you find two, file two, and link them.`,
      },
      {
        title: 'The smallest reproducing case',
        body: `To **reproduce** a bug is to make it happen again on purpose. The **smallest reproducing case** is the shortest set of steps and inputs that still shows the bug. People often call it a minimal repro.

Why bother shrinking it? Fewer steps mean fewer suspects, and fewer suspects mean a faster fix. Here's how to get there:

- **Vary one thing at a time.** Admin or standard user? Server or Windows 11? Third-party antivirus present or not? Each answer either removes a suspect or belongs in the title.
- **Replace the big setup with a small program.** Instead of the vendor's VPN client, use a 10-line program that calls the SDK and prints the result.
- **Turn it into a failing test** when you can. A failing test is the most precise report there is, and after the fix, it guards against the bug coming back.
- **Find the first bad version.** \`git bisect\` does a **binary search** through the commit history. A binary search finds something by halving the range again and again. You mark one commit good and one bad. Git checks out the commit halfway between, and you, or a script, say whether that one is good or bad. It repeats until it names the first bad commit.

\`\`\`bash
git bisect start
git bisect bad HEAD
git bisect good v4.2.0          # last release that worked
git bisect run ./repro.sh       # exit code 0 means good, 1 means bad
git bisect reset                # return to where you started
\`\`\``,
      },
      {
        title: 'Facts first, guesses labeled',
        body: `Here's a habit that makes a report trustworthy: keep what you observed apart from what you think caused it.

**Observations** are steps, outputs and log lines that anyone can check. A **hypothesis** is your guess at the cause. Hypotheses are useful too, but label them. Why? Because a wrong cause written as fact sends the developer down the wrong path.

Here's what a report for the nightly failure might look like:

\`\`\`text
Title: DefenderCheck returns Unknown for standard users (admin gets On), since build 2026.10.28

Environment
- Windows Server 2022 (build 20348) x64; also reproduces on Windows 11 x64
- SDK build 2026.10.28, commit a1b2c3d; last good build 2026.10.27
- Defender alone, no third-party antivirus; tamper protection on
- Run as standard user "testuser"; VM image ws2022-base, reverted before each run

Steps to reproduce
1. Revert the VM to snapshot ws2022-base.
2. Sign in as testuser (not an administrator).
3. Run defender_probe.exe (attached, 10 lines: calls DefenderCheck, prints the result).

Expected: On. Windows Security shows real-time protection on, and
          Get-MpComputerStatus shows RealTimeProtectionEnabled = True.
Actual:   Unknown. SDK log: "ReadDword failed rc=5" (5 = ERROR_ACCESS_DENIED).

Frequency: 5 of 5 runs as testuser. As administrator, 5 of 5 runs return On.
Impact:    Standard users are reported Unknown; vendors that block Unknown
           will deny compliant devices.

Hypothesis (not confirmed): the 10.28 change opens the key asking for
write access, which standard users do not have under HKLM.

Attachments: defender_probe.cpp, full SDK log, Get-MpComputerStatus output.
\`\`\``,
      },
    ],
    example: {
      title: 'From a nightly failure to that report',
      steps: [
        '**Observe.** The nightly Server 2022 job reports Unknown. You revert the VM to its **snapshot**, so you start clean. A snapshot is a saved copy of the machine\'s disk and memory. Then you run the job again by hand: Unknown, 5 times out of 5. The bug is real, and you can reproduce it.',
        '**Vary one thing at a time.** As administrator on the same VM, the result is On. As a standard user on a Windows 11 VM, it\'s Unknown. So the trigger is the standard-user account, on any Windows version. Then why did it look like a Server bug? Because the Server job was the only nightly job that ran as a standard user.',
        '**Shrink.** Replace the 400-test nightly suite with `defender_probe.exe`, a 10-line program. Build 2026.10.27 returns On, and build 2026.10.28 returns Unknown. `git bisect` between them names one commit.',
        '**Write.** Fill in the report above. Notice that the title names the real condition, standard users. And the hypothesis is labeled as unconfirmed.',
        '**The close alternative.** Suppose you had written "Defender check broken on Server 2022, see nightly log." A developer tries it on a Server VM as administrator, and sees On. They close the ticket as "cannot reproduce", and the bug ships.',
      ],
      result: 'Varying one factor at a time moved the title from the wrong suspect, Server, to the real condition, standard users. The small probe and the build range then let a developer reproduce and locate the bug in minutes.',
    },
    agentMistake: `Agents are useful for drafting reports from logs. They also make predictable mistakes:

- They state a root cause as fact ("caused by a race in the cache") with no evidence.
- They paste hundreds of log lines without pointing at the one that matters.
- They leave out the environment, or fill it with versions that look right but were never checked.
- They write "reproduced" after reading the code, without running anything.
- They merge two different failures into one report.

So check that every statement traces to a step, an output or a log line you can point to. Check that the hypothesis is labeled. Then follow the steps yourself on a clean snapshot, exactly as written.`,
    verify: `- Follow your own steps on a freshly reverted VM, reading only the report. If you needed anything that isn't written there, add it.
- Ask a teammate to reproduce the bug from the report alone, and note every question they ask. Each question is a missing line.
- If you attached a failing test, run it on the last good build and on the first bad build. It should pass on the first, and fail on the second.
- Remove one step at a time, and check that the bug still reproduces. Stop when no step can be removed.`,
    misconception: {
      claim: 'A longer report with every log line in it is more helpful.',
      correction: 'Length doesn\'t help a developer. A report helps when it reproduces quickly and points at the evidence. So attach the full logs, but quote only the two or three lines that matter in the report itself. And cut every step that isn\'t needed to see the bug.',
    },
    recap: [
      'A good report has a precise title, the full environment, numbered steps from a clean state, expected vs actual with a source, the frequency, and the key log lines.',
      'Shrink to the smallest reproducing case by varying one factor at a time. A failing test or a short probe program is the best repro.',
      'Keep observations and hypotheses apart, and label the hypothesis.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why write "Expected" and "Actual" separately, with a source for the expected result, instead of "the result is wrong"?',
        answer: 'The developer needs to know what correct looks like, and where that comes from, such as Windows Security showing protection on. And sometimes the bug is in the expectation itself, because the requirement is unclear. A cited source lets the team settle that quickly. The nearest wrong form is "the result is wrong", because it forces the developer to guess what you expected.',
      },
      {
        kind: 'scenario',
        question: 'A bug appears in about 1 run out of 20. What do you put in the report so it is still actionable?',
        answer: 'State the frequency, for example 3 failures in 60 runs, and give the exact command that runs it in a loop. Describe the conditions that make it more likely, such as machine load, parallel jobs or a Defender update running. Attach logs from one failing run and one passing run, so the developer can compare them. If test order matters, include the shuffle seed, which is the number that recreates the same random test order. The nearest wrong report is "Intermittent, cannot reproduce". It may be true, but it gives the developer nothing to start from.',
      },
      {
        kind: 'transfer',
        question: 'A Lumist user writes to support: "onboarding is broken". What are the first three things you ask, and why?',
        answer: 'First, ask which device, OS version and app version they use, because many bugs exist on one platform or one release only. Second, ask which onboarding step they were on and what they tapped. That gives you the steps to reproduce. Third, ask what they expected and what happened instead, ideally with a screenshot. That gives you expected versus actual. The nearest wrong move is asking "can you try again?" first, because the bug may disappear without telling you anything.',
      },
    ],
    sources: [
      { title: 'Bug Writing Guidelines (Mozilla Bugzilla)', url: 'https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html' },
      { title: 'git-bisect documentation', url: 'https://git-scm.com/docs/git-bisect' },
    ],
  },
};
