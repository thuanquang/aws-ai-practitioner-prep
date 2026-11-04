import type { InterviewLessonSet } from '../lesson-types';

/**
 * Module 6, Testing and SDET. The recurring example is `DefenderCheck`, a class that reports
 * whether Windows Defender real-time protection is On, Off or Unknown by reading the registry
 * through an `IRegistry` interface, so tests can inject a `FakeRegistry`.
 */
export const testingLessons: InterviewLessonSet = {
  'testing-pyramid': {
    minutes: 22,
    problem: `Suppose OESIS has a function that reports whether Windows Defender's real-time protection is on. The testing lessons call it \`DefenderCheck\`. That class is made up for teaching; it is not OPSWAT's real API. A teammate suggests testing it one way only. Install a vendor's VPN client (the app that connects a laptop to the company network) with OESIS inside on a Windows **virtual machine (VM)**, a whole computer simulated in software. Switch protection off, and check that the VPN refuses to connect.

That test takes 15 minutes, needs a licensed VM image, and sometimes fails because the network is slow. You need to decide what else to test, at which level, and explain why.`,
    sections: [
      {
        title: 'Three levels, defined by what is real',
        body: `A **test** is code that runs part of the product with chosen inputs and checks the result automatically. Tests are grouped into levels by how much of the real system they run.

- A **unit test** runs one small piece of code, such as one class, inside the test process. Anything slow or outside your control (the registry, which is the Windows database of system and app settings, or the network, or other services) is replaced by a **test double**, a stand-in object the test controls. A **fake** is one kind of test double: a small working version of the real thing, such as a \`FakeRegistry\` that keeps values in memory. Unit tests take milliseconds and need no special machine.
- An **integration test** runs your code together with the real parts it depends on. For OESIS that means \`RealRegistry\` reading the real Windows registry on a Windows VM, or the SDK asking the real **WMI** (Windows Management Instrumentation), the Windows service that answers questions about the system, including Defender's status. These take seconds to minutes and need the right OS.
- An **end-to-end (E2E) test** runs the whole chain the way a customer uses it: the VPN client with OESIS inside, the **policy server** that decides which devices may connect, and a real Windows machine. It takes minutes and needs a lab.

| Level | What is real | OESIS example | Time | A failure tells you |
|---|---|---|---|---|
| Unit | One class | \`DefenderCheck\` with a \`FakeRegistry\` that returns 1 must report Off | ms | Which function and which input |
| Integration | Your code plus the real OS | \`RealRegistry\` on a Windows 11 VM reads the real Defender value | seconds | A belief about Windows is wrong somewhere on this path |
| End-to-end | The whole product chain | VPN client on a VM with Defender off is refused by the policy server | minutes | Something in a long chain is wrong |

The framework does not decide the level. GoogleTest can run all three. The level depends on how much of the code and the environment is real.`,
      },
      {
        title: 'Why the shape is a pyramid',
        body: `The **test pyramid** is a picture of a healthy mix: many unit tests at the bottom, fewer integration tests in the middle, and a few E2E tests at the top. The shape follows cost.

- **Speed.** A thousand unit tests finish in seconds, so developers run them on every change. Ten E2E tests can take hours.
- **Flakiness.** A **flaky test** passes and fails on the same code with nothing changed. Every real network, VM and service adds a way to fail by chance, so E2E tests are the flakiest.
- **Diagnosis.** A failed unit test names one function and one input. A failed E2E test means something in the VPN client, OESIS, the VM, the network or the policy server went wrong, and someone has to dig.
- **Reach.** Rare cases, such as a registry value of 7 or WMI timing out, are one line of setup with a fake and very hard to stage on a real machine.

When most tests sit at the top, people call the shape an **ice-cream cone**. That suite is slow, flaky and hard to debug, so the team stops trusting it.

So write each test at the lowest level that can see the bug. Add a higher-level test only for what the lower levels cannot see.`,
      },
      {
        title: 'What each level catches that the others miss',
        body: `Each level has a blind spot, so a good suite needs all three.

- **Unit tests** check your logic: how registry values map to On, Off and Unknown, and what happens when a read fails. Their blind spot is the fake. A fake behaves the way you *believe* Windows behaves. If that belief is wrong, the fake and the code agree with each other and every unit test passes.
- **Integration tests** check those beliefs against the real OS. Registry redirection is a classic case. On 64-bit Windows, a 32-bit program that reads \`HKLM\\SOFTWARE\\...\` is quietly sent to \`HKLM\\SOFTWARE\\WOW6432Node\\...\` unless it asks for the 64-bit view. A fake knows nothing about this. Only a run of the 32-bit build on real 64-bit Windows shows it.
- **E2E tests** check the wiring between products: the vendor's client loads the SDK, the result reaches the policy server, and the server really blocks the device. One or two E2E tests per main flow are usually enough, because the logic underneath is already tested lower down.`,
      },
    ],
    example: {
      title: 'Placing three bugs on the pyramid',
      steps: [
        '**Bug A.** For a registry value of 7, the code reports On. Real machines almost never hold a 7, so a VM will not show it. A unit test with a `FakeRegistry` that returns 7 shows it in a millisecond, and the failure points at the mapping code. Lowest level that sees it: unit.',
        '**Bug B.** The SDK ships as a 32-bit library. On 64-bit Windows its registry read is redirected to `WOW6432Node`. In this example the Defender value is not kept there, so the read fails and the SDK returns Unknown. Every unit test passes, because `FakeRegistry` has no idea redirection exists. An integration test that runs the 32-bit build on a real 64-bit Windows VM fails at once. Lowest level: integration.',
        '**Bug C.** OESIS reports Off correctly, but the vendor\'s client sends its report to the policy server without the Defender field, and the server lets the device in. OESIS\'s own tests cannot see what the client sends. One E2E test (Defender off, so the connection must be refused) catches it. Lowest level: E2E.',
        '**The close alternative.** With only the 15-minute E2E test, bug A ships, because no VM holds a 7. Bug B shows up only as "VPN refused", and someone spends a day finding which layer failed. With only unit tests, bug B ships, because the fake shares your wrong belief about Windows.',
      ],
      result: 'Each bug was caught at the cheapest level that could see it. The suite needs many unit tests, some integration tests on real Windows, and a few E2E tests. The single slow E2E test on its own would have missed bug A and turned bug B into a long hunt.',
    },
    agentMistake: `Agents often write a test that looks like a unit test but reads the real machine:

\`\`\`cpp
TEST(DefenderCheckBasic, ReportsOn) {
  RealRegistry registry;            // reads THIS machine's registry
  DefenderCheck check(registry);
  EXPECT_EQ(check.RealTimeProtection(), RtpState::On);
}
\`\`\`

It passes on the agent's Windows machine, where Defender happens to be on. It fails on a CI machine (continuous integration: the server that builds and tests every change) where a third-party antivirus has turned Defender off, and it cannot even build on a Linux CI machine. It is an integration test with a hidden assumption about the machine, filed as a unit test.

Agents also tend to propose a new E2E test for a bug a unit test could pin down, or to delete a slow integration test "to speed up CI".

To catch it, look in unit test targets for \`Real*\` classes, \`<windows.h>\`, file paths, network calls or anything that needs admin rights. For each test, ask: "Which level is this, and is it the lowest level that sees this bug?"`,
    verify: `- Run the unit test binary on a machine with no network, as a standard user, and on Linux when the code under test is portable. The results must be the same everywhere.
- Label tests by level so you can run and time them separately. With CMake, \`gtest_discover_tests(defender_check_test PROPERTIES LABELS unit)\` attaches a label, and \`ctest -L unit\` should then finish in seconds.
- For every bug fixed, write down the lowest level that would have caught it, and check that a test exists there.
- Count tests per level now and then. If the top grows faster than the bottom, the suite is drifting toward the ice-cream cone.`,
    misconception: {
      claim: 'End-to-end tests are the most realistic, so more of them gives better quality.',
      correction: 'They are the most realistic, and also the slowest, the flakiest and the vaguest when they fail. They can only try a few paths, and rare inputs such as a registry value of 7 are hard to stage. Quality comes from catching each bug at the cheapest level that can see it, with a few E2E tests on top to prove the parts are wired together.',
    },
    recap: [
      'The level of a test depends on how much is real: one class with fakes (unit), your code with the real OS (integration), or the whole product chain (E2E).',
      'Lower levels are faster, less flaky and point at the cause. Higher levels see wiring and real OS behavior that fakes cannot.',
      'Put each test at the lowest level that sees the bug. A fake can share your wrong belief about Windows, so you still need integration tests on real machines.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A test builds `DefenderCheck` with a `FakeRegistry` that returns 1 and expects Off. Which level is it?',
        answer: 'Unit. Only one class runs, and the registry is replaced by a fake the test controls, so it needs no Windows and runs in milliseconds. It would be an integration test only if it used `RealRegistry` to read a real registry. The nearest wrong answer is "integration, because it uses GoogleTest". The framework does not decide the level, and GoogleTest runs integration tests too.',
      },
      {
        kind: 'scenario',
        question: 'Customers report that OESIS says Unknown for Defender on every 64-bit Windows machine. All unit tests pass. Where do you add a test first, and why?',
        answer: 'Add an integration test that runs the shipped build on a real 64-bit Windows VM and checks that it reads the real Defender value. The bug lives where your code meets the OS, and a fake cannot show it because the fake shares the belief that caused the bug. An E2E test would also fail, but it takes far longer and would only say "VPN refused", without naming the layer that broke.',
      },
      {
        kind: 'transfer',
        question: 'In your Flutter app, a function formats prices as "1.000.000 ₫". Which kind of Flutter test should check the formatting, and what would the other kinds add?',
        answer: 'A plain unit test with the `test` package. It runs in milliseconds and points straight at the formatter. A widget test adds a check that the price widget really uses the formatter, and an `integration_test` on a device adds the full purchase flow. Checking the format only through an integration test is the nearest wrong choice. It works, but it takes minutes, and a failure could come from any screen on the way. It is the same pyramid with Flutter names.',
      },
    ],
    sources: [
      { title: 'The Practical Test Pyramid (Ham Vocke, martinfowler.com)', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
    ],
  },

  'testing-gtest': {
    minutes: 32,
    problem: `Your first OESIS ticket is to add tests for \`DefenderCheck\`, the class that reports whether Defender real-time protection is On, Off or Unknown. The team uses GoogleTest. An agent offers to write 20 tests in a minute.

Before you accept them, you need to read GoogleTest code fluently: which macro does what, what happens after a check fails, and how one test runs over many inputs.`,
    sections: [
      {
        title: 'The class under test, a first test, and how it runs',
        body: `**GoogleTest** (often called gtest) is Google's C++ test framework. You write tests with its macros, compile them into a test program, and run it. The program prints each result and exits with a non-zero code if any test failed. That exit code is what CI looks at.

This is the class the testing lessons use. It reads one registry value through an interface, so a test can hand it a fake registry. A **DWORD** is a 32-bit number value in the registry, held here in a \`uint32_t\`. \`std::optional<uint32_t>\` holds either a number or nothing, written \`std::nullopt\`.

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

The logic is simplified for teaching. A real product would also ask WMI or Windows Security Center. The test code has a fake registry that stores values in a map. The mocks lesson explains why it is built this way.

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

A first test:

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

- \`TEST(SuiteName, TestName)\` defines one **test**, a function GoogleTest runs for you. Tests with the same first name form a **test suite**. GoogleTest asks that neither name contain an underscore.
- \`EXPECT_EQ(a, b)\` is an **assertion**, a check that records a failure and prints both values when they differ. Give \`RtpState\` an \`operator<<\` so a failure prints \`On\` or \`Off\` in readable form.
- Most tests follow **arrange, act, assert**: set up the inputs, call the code, check the result.

To build the tests and register them with **CTest**, CMake's test runner:

\`\`\`cmake
find_package(GTest REQUIRED)
enable_testing()
add_executable(defender_check_test defender_check_test.cpp defender_check.cpp)
target_link_libraries(defender_check_test PRIVATE GTest::gtest_main)
include(GoogleTest)
gtest_discover_tests(defender_check_test PROPERTIES LABELS unit)
\`\`\`

\`GTest::gtest_main\` supplies \`main()\`. \`gtest_discover_tests\` tells CTest about every test inside the binary. To run a single test, use \`./defender_check_test --gtest_filter=DefenderCheckBasic.ZeroMeansOn\`.`,
      },
      {
        title: 'EXPECT keeps going, ASSERT stops',
        body: `Every check comes in two forms that test the same condition.

- \`EXPECT_EQ\`, \`EXPECT_TRUE\`, \`EXPECT_NE\`, \`EXPECT_LT\` and the rest record a failure and **continue** the test. Use them by default, so one run shows every wrong value.
- \`ASSERT_EQ\`, \`ASSERT_TRUE\` and the rest record a failure and **return from the current function** at once. Use them when the rest of the test cannot run safely after this check fails.

Suppose \`CollectPosture(registry)\` runs all checks and returns a \`PostureReport\` with fields \`rtp\` and \`compliant\`, or \`std::nullopt\` if collection failed.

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

If the first check were \`EXPECT_TRUE\`, a failed collection would continue to \`report->rtp\`, which reads an empty \`optional\`. That is undefined behavior, and the test program may crash and lose the results of every later test.

Three details catch people out:

- "Returns from the current function" means only that function. An \`ASSERT_*\` inside a helper returns from the helper, and the test body carries on. Write \`ASSERT_NO_FATAL_FAILURE(Helper());\` if the test must stop too.
- \`ASSERT_*\` only compiles inside functions that return \`void\`.
- \`EXPECT_EQ\` on two C strings (\`const char*\`) compares the pointers. Use \`EXPECT_STREQ\`, or compare \`std::string\` objects.

You can add context to any check with \`<<\`, for example \`EXPECT_EQ(state, RtpState::Off) << "registry value " << value;\`.`,
      },
      {
        title: 'Fixtures: shared setup with TEST_F',
        body: `When several tests need the same setup, put it in a **test fixture**, a class that holds the objects those tests share.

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

- \`TEST_F(FixtureName, TestName)\` uses the fixture. The first argument must be the fixture's class name.
- GoogleTest creates a **fresh fixture object for every test**. It calls \`SetUp()\` before the test body and \`TearDown()\` after it. A change one test makes to \`registry_\` cannot leak into the next test.
- Members are built in the order they are declared. \`registry_\` comes before \`check_\`, so \`check_\` refers to a registry that already exists.
- A suite name is used with either \`TEST\` or \`TEST_F\`, never both. That is why the first test used a different suite name.`,
      },
      {
        title: 'One test body over many inputs: TEST_P',
        body: `The mapping from registry value to state has several cases. Writing a near-copy of the same test for each one is noisy. A **value-parameterized test** writes the body once and runs it for every value in a list.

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

- The fixture derives from \`::testing::TestWithParam<T>\`, where \`T\` is the type of one case.
- \`TEST_P\` defines the body. \`GetParam()\` returns the current case.
- \`INSTANTIATE_TEST_SUITE_P(Prefix, Fixture, generator)\` supplies the cases, and \`::testing::Values(...)\` lists them one by one.
- Each case becomes its own test with a name like \`AllValues/RtpMappingTest.MapsRegistryValue/2\`, so a failure tells you which case broke. Adding a case is one line.

The test design lesson explains how to choose those five values.`,
      },
    ],
    example: {
      title: 'Choosing EXPECT or ASSERT in an agent\'s test',
      steps: [
        '**Input.** An agent writes `EXPECT_TRUE(report.has_value());` and then `EXPECT_EQ(report->rtp, RtpState::Off);`. In one CI run, `CollectPosture` fails and the report is empty.',
        '**What happens.** The first check records a failure and the test continues. The next line reads `report->rtp` from an empty `optional`, which is undefined behavior. On your machine it may print garbage. In CI the whole test program may crash, so the tests after this one never report.',
        '**Decision.** Change the first check to `ASSERT_TRUE`. Keep the later checks as `EXPECT_*`, because once a report exists, each field can be checked on its own.',
        '**Observed result.** The failed run now prints one clear failure for `report.has_value()`, the test returns, and every other test in the binary still runs and reports.',
        '**Close alternative.** Making every check an `ASSERT_*` also avoids the crash. But when both `rtp` and `compliant` are wrong, the run shows only the first. You fix it, rerun, and only then see the second.',
      ],
      result: 'Use `ASSERT_*` for the check that guards everything after it, and `EXPECT_*` for the rest. The run is safe, and one run shows every wrong field.',
    },
    agentMistake: `Agent-written GoogleTest code often compiles, passes, and checks almost nothing. Look for these shapes:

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

Also watch for \`EXPECT_EQ\` on two \`const char*\`, an \`ASSERT_*\` in a helper that the agent assumes ends the test, and \`GTEST_SKIP()\` added so a test silently does nothing in CI.

One question finds most of these: "Which wrong implementation would make this test fail?" If you cannot name one, the test checks nothing.`,
    verify: `- Do the curriculum exercise. Write 10 tests for \`DefenderCheck\` yourself. Then ask an agent for 10 more and review each one with the question above.
- Build and run with \`cmake --build build && ctest --test-dir build -L unit --output-on-failure\`.
- Read the summary. GoogleTest prints how many tests ran and passed, and a line such as \`YOU HAVE 1 DISABLED TEST\` if any are switched off. A drop in the count is a red flag.
- Break the code on purpose. Change \`*v == 1\` to \`*v != 0\` in \`RealTimeProtection()\` and rebuild. The cases for 2 and 0xFFFFFFFF must now fail. Then undo the change.
- Run \`./defender_check_test --gtest_shuffle --gtest_repeat=50\`. Tests that secretly depend on each other's order will start to fail.`,
    misconception: {
      claim: '`ASSERT_*` is the stronger check, so it is safer to use it everywhere.',
      correction: 'Both forms check exactly the same condition. They differ only in what happens after a failure. `ASSERT_*` returns from the current function, so later checks never run and one run can hide other wrong values. Use `ASSERT_*` only where continuing would crash or be meaningless, such as before using a pointer or an `optional` that might be empty.',
    },
    recap: [
      '`TEST` defines a test. `TEST_F` adds a fixture that is created fresh for every test, with `SetUp()` and `TearDown()` around the body.',
      '`EXPECT_*` records a failure and continues. `ASSERT_*` records it and returns from the current function only.',
      '`TEST_P` with `INSTANTIATE_TEST_SUITE_P` and `::testing::Values` runs one body over a list of cases, each reported as its own test.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'An `ASSERT_EQ` fails inside a helper function that a test calls. What happens next?',
        answer: 'The failure is recorded and the helper returns at once. The test body then continues after the call, because `ASSERT_*` returns only from the function it is in. The nearest wrong answer is "the whole test stops". To get that behavior, write `ASSERT_NO_FATAL_FAILURE(Helper());` in the test.',
      },
      {
        kind: 'scenario',
        question: 'You must check the same mapping for 12 registry values. The agent wrote 12 almost identical `TEST` functions. What do you change, and what is weak about a single test with a `for` loop instead?',
        answer: 'Use one `TEST_P` body and list the 12 cases in `INSTANTIATE_TEST_SUITE_P` with `::testing::Values`. Each case is reported as its own test with an index, and adding a case is one line. A single test with a loop also runs every value, but a failure does not say which value failed unless you add `<< value` to the check, and an `ASSERT_*` inside the loop stops at the first bad value and hides the rest.',
      },
      {
        kind: 'transfer',
        question: 'You know pytest. Which pytest features match `TEST_P` and a fixture\'s `SetUp()`, and does a failing pytest `assert` behave like `EXPECT_*` or `ASSERT_*`?',
        answer: '`@pytest.mark.parametrize` matches `TEST_P` with `INSTANTIATE_TEST_SUITE_P`: one body, many reported cases. A `@pytest.fixture` matches `SetUp()`, and code after `yield` in the fixture matches `TearDown()`. A failing `assert` raises an exception and ends that test function, so it behaves like `ASSERT_*`. Assuming it behaves like `EXPECT_*` is the common mistake, because plain pytest has no built-in check that records a failure and keeps going.',
      },
    ],
    sources: [
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
      { title: 'GoogleTest Advanced Topics (value-parameterized tests, sub-routine assertions)', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },

  'testing-mocks': {
    minutes: 32,
    problem: `\`DefenderCheck\` must read the Windows registry. Your CI runs unit tests on Linux machines, which have no registry. Even on Windows you cannot switch Defender off and on between tests. That needs admin rights, and **tamper protection**, a Defender feature that blocks outside changes to its settings, may refuse.

You still need to test what \`DefenderCheck\` does with every possible registry answer, in milliseconds, on any OS.`,
    sections: [
      {
        title: 'Put the OS behind an interface and inject it',
        body: `A **dependency** is something your code needs but does not compute itself, such as the registry, the clock or the network. The technique is to reach the dependency only through an **interface**, a C++ class whose functions are all pure virtual (declared \`= 0\`, with no body) apart from a virtual destructor, and to let the caller supply the object.

\`\`\`cpp
class IRegistry {
 public:
  virtual ~IRegistry() = default;
  virtual std::optional<uint32_t> ReadDword(const std::string& key,
                                            const std::string& name) = 0;
};
\`\`\`

In production, \`RealRegistry\` implements it with the Windows API:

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

\`RRF_SUBKEY_WOW6464KEY\` asks for the 64-bit registry view even from a 32-bit build, which avoids the redirection bug from the pyramid lesson.

\`DefenderCheck\` takes an \`IRegistry&\` in its constructor. Handing an object its dependencies from outside, instead of letting it create them, is called **dependency injection**. A place where you can swap one implementation for another without editing the code that uses it is called a **seam**.

\`\`\`cpp
// Production
RealRegistry registry;
DefenderCheck check(registry);

// Test
FakeRegistry registry;
registry.Set(kRtpKey, kRtpValue, 1);
DefenderCheck check(registry);   // the same class, fed scripted values
\`\`\`

\`DefenderCheck\` cannot tell the difference, because it only knows \`IRegistry\`. The cost is one virtual call per read, which is tiny next to a registry read. C++ has two other seams: a template parameter, chosen at compile time, and linking a different \`.cpp\` file into the test build. The interface seam is the easiest to read, so it is the usual choice.`,
      },
      {
        title: 'Five kinds of test double',
        body: `**Test double** is the general name for any object that stands in for a real dependency during a test, like a stunt double in a film. People often call all of them "mocks", but the kinds do different jobs.

| Kind | What it does | OESIS example |
|---|---|---|
| Dummy | Fills a parameter and is never used | A logger passed in on a path that never logs |
| Stub | Returns fixed answers, with no logic | \`ReadDword\` returns 1 for any key |
| Fake | A small working version of the real thing | \`FakeRegistry\`, a map from (key, name) to value; missing entries return \`std::nullopt\` |
| Spy | A stub that also records how it was called | Counts reads and stores the key names for the test to inspect |
| Mock | Is told in advance which calls to expect, and fails the test if the calls differ | gMock \`MockRegistry\` with \`EXPECT_CALL\` |

The difference between a stub and a fake matters here. A stub that returns 1 for any key cannot notice that \`DefenderCheck\` asks for the wrong key, so a typo in the key path passes. \`FakeRegistry\` answers only for the exact key and name it was given. The same typo returns \`std::nullopt\`, the state becomes Unknown, and a test that expects Off fails.

A fake also carries a belief about the real thing, for example "\`RealRegistry\` returns \`std::nullopt\` when access is denied". Check that belief with a **contract test**: one set of tests run against both \`FakeRegistry\` and \`RealRegistry\` (the second on a Windows VM), so the two cannot drift apart.`,
      },
      {
        title: 'gMock, and the trap of testing the mock',
        body: `**gMock** is the mocking library that ships with GoogleTest. It writes a mock class for you.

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

- \`MOCK_METHOD(return type, name, (parameters), (override))\` creates the method. If the interface method were \`const\`, the last part would be \`(const, override)\`.
- \`EXPECT_CALL\` states, before the code runs, that this method will be called with these arguments. \`WillOnce(Return(x))\` scripts the answer for one call. \`::testing::_\` matches any argument, and \`.Times(n)\` sets how many calls to expect.
- When the mock is destroyed at the end of the test, gMock checks that every expectation was met and fails the test if one was not.

That test is fine, because its last line checks the **outcome**, the state \`DefenderCheck\` returns. Compare it with this one:

\`\`\`cpp
TEST(DefenderCheckMock, ReadsRegistry) {
  MockRegistry registry;
  EXPECT_CALL(registry, ReadDword(::testing::_, ::testing::_))
      .WillOnce(::testing::Return(std::optional<uint32_t>(1)));
  DefenderCheck check(registry);
  check.RealTimeProtection();   // result ignored
}
\`\`\`

It passes whether \`DefenderCheck\` reports On, Off or Unknown for the value 1, and it passes when the key is wrong. It only proves that the code called the registry once. It checks the mock's script and nothing about the product.

A related problem is **over-specification**: expecting exact call counts or orders that are not requirements. If someone adds a cache so that two checks share one registry read, a \`.Times(2)\` expectation fails although the behavior is correct. A rule of thumb:

- For **queries**, such as reading the registry or asking WMI, use a fake or a stub and assert on the result.
- Use mock expectations only when **the call itself is the required behavior**, such as "notify the vendor's callback exactly once when the state changes" or "never write to the registry", which gMock expresses with \`.Times(0)\`.`,
      },
    ],
    example: {
      title: 'Testing the "cannot read" case with a fake',
      steps: [
        '**Requirement.** If the registry value cannot be read, for example because access is denied, `DefenderCheck` must report Unknown and never On. A false On would let an unprotected device onto the network.',
        '**Problem on a real machine.** To make the read fail you would have to change the key\'s permissions. That needs admin rights, may be blocked by tamper protection, and can leave the VM broken for the next test.',
        '**Decision.** Use `FakeRegistry` and leave the value unset. `ReadDword` returns `std::nullopt`, which is what `RealRegistry` returns for any failed read. The test expects `RtpState::Unknown`.',
        '**Observed result.** The agent\'s first version started with `if (v.value_or(0) == 0) return RtpState::On;`. `value_or(0)` turns a missing value into 0, so the fake test fails with On instead of Unknown, in under a millisecond, on a Linux CI runner. After the fix it passes.',
        '**Close alternative.** A mock with `EXPECT_CALL(registry, ReadDword(_, _)).WillOnce(Return(std::nullopt))` and no check on the result also runs the failure path. It passes with the buggy `value_or(0)` code, because it only checks that the read happened.',
      ],
      result: 'The fake made a hard-to-stage failure cheap to test, and the outcome assertion caught the bug. Keep one integration test on a real Windows VM that confirms `RealRegistry` really returns `std::nullopt` when access is denied, because the fake is only as true as that belief.',
    },
    agentMistake: `Agents reach for mocks because they are quick to generate, and then make the same few mistakes:

- **Testing the mock.** An \`EXPECT_CALL\` and a call, with no check on what the code returned. The test passes for any logic.
- **Fitting the mock to the bug.** When a test fails, the agent changes the scripted return value or the expected result until it passes. Read the diff of every test the agent touched, as carefully as the product code.
- **Mocking the class under test.** The agent mocks \`DefenderCheck\` itself, or one of its methods, so the real logic never runs.
- **A stub where a fake is needed.** \`ON_CALL(registry, ReadDword(_, _)).WillByDefault(Return(...))\` answers every key, so a wrong key path is never noticed.

To catch these, name for each test one wrong implementation it would fail on. Then try it. Swap the \`On\` and \`Off\` returns in \`RealTimeProtection()\` and run the suite. Every test that still passes is checking something other than the logic.`,
    verify: `- Break the logic on purpose (swap \`On\` and \`Off\`, or delete the \`*v == 1\` check) and confirm the behavior tests fail. A test that stays green is testing the mock.
- Build the unit test target on Linux. If it compiles and links without \`<windows.h>\` or Advapi32 (the Windows library that holds the registry functions), the seam is clean.
- Run a contract test against \`RealRegistry\` on a Windows VM: an existing value returns its number, and a missing value returns \`std::nullopt\`. This keeps \`FakeRegistry\` honest.
- In gMock, wrap a mock as \`::testing::StrictMock<MockRegistry>\` when any unexpected call should fail the test, and as \`::testing::NiceMock<MockRegistry>\` when extra calls do not matter.`,
    misconception: {
      claim: 'Mock, fake and stub are three names for the same thing.',
      correction: 'They are all test doubles, but they do different jobs. A stub or a fake supplies data, and the test then checks the result your code produced. A mock checks the calls themselves. If you use mocks for plain data reads, your tests end up checking how the code talks to the registry instead of what it decides, which is exactly how a test passes while the logic is wrong.',
    },
    recap: [
      'Reach the OS only through an interface such as `IRegistry` and inject it. Tests pass a fake through the same seam that production uses for `RealRegistry`.',
      'Stubs return fixed answers, fakes are small working versions, spies record calls, and mocks verify calls. Prefer fakes for reads, and assert on outcomes.',
      'A test that only checks a mock was called passes for any logic. Prove each test fails when the logic is broken.',
    ],
    checks: [
      {
        kind: 'quick',
        question: '`FakeRegistry` stores values in a map and returns `std::nullopt` for anything it was not given. Is it a stub, a fake or a mock, and why does that matter for a typo in the key path?',
        answer: 'It is a fake, because it has real, simple behavior: it answers only for the exact key and name. If `DefenderCheck` asks for a misspelled key, the fake returns `std::nullopt`, the state becomes Unknown, and a test that expects Off fails. A stub that returns 1 for any key is the nearest wrong choice, because it lets the typo pass. It is not a mock, because it sets no expectations about calls.',
      },
      {
        kind: 'scenario',
        question: 'An agent adds a 60-second cache to `DefenderCheck`. Five mock-based tests now fail with "expected to be called twice, actual: called once". The tests that check returned states all pass. What do you do?',
        answer: 'Rewrite the five tests to check outcomes, because the number of registry reads was never a requirement. Then test the real new requirement, the cache. Inject a clock (an object the code asks for the time, so the test can move time forward), read once, change the fake\'s value, and check that the old state comes back before 60 s and the new state after. Changing `.Times(2)` to `.Times(1)` is the nearest wrong move: CI turns green, the tests stay brittle, and nothing checks that the cache expires.',
      },
      {
        kind: 'transfer',
        question: 'A Flutter widget shows the weather from an HTTP API. How do you apply the same idea in a widget test?',
        answer: 'Do not let the widget create its own HTTP client. Inject it, for example as an `http.Client` passed to the repository the widget uses. In the test, pass a `MockClient` from `package:http/testing.dart`, which returns scripted responses (by this lesson\'s terms it is a stub or a fake, despite the name). Then assert on what the widget shows, such as "31°C". Calling the real API is the nearest wrong option, because the test becomes slow and flaky and fails whenever the weather service is down.',
      },
    ],
    sources: [
      { title: 'gMock for Dummies', url: 'https://google.github.io/googletest/gmock_for_dummies.html' },
      { title: 'Test Double (Martin Fowler)', url: 'https://martinfowler.com/bliki/TestDouble.html' },
    ],
  },

  'testing-design': {
    minutes: 30,
    problem: `OESIS has a second Defender rule. Defender's **signatures**, the definition files that describe known malware, must be at most 7 days old for the device to pass. An agent writes two tests, one with 1-day-old signatures and one with 30-day-old signatures, and reports that the function is covered. Both tests pass.

You need a method that picks inputs likely to find bugs, with a reason for each input, so you can show the agent what it missed.`,
    sections: [
      {
        title: 'Equivalence partitions',
        body: `An **equivalence partition** is a group of inputs that the specification says should be handled the same way. If the code is right for one value in the group, it is probably right for the others, so one test per partition covers the group. Build partitions from the requirement, and include **invalid** partitions too: inputs that should be rejected, or that come from a failure.

For the registry value that \`DefenderCheck\` reads:

| Partition | Example input | Expected |
|---|---|---|
| Protection on | 0 | On |
| Protection off | 1 | Off |
| Unexpected number | 2 to 4294967295 | Unknown |
| Value cannot be read | \`std::nullopt\` | Unknown |

The last two give the same answer but have different causes and run different code, so they are separate partitions.

Inputs are more than function arguments. Whether the process runs as admin, which Windows version it runs on, and whether a third-party antivirus is installed are inputs too. Each has its own partitions, and the CI lesson shows how to combine them.`,
      },
      {
        title: 'Boundary values',
        body: `A **boundary value** is an input at the edge of a partition, together with the inputs just inside and just outside that edge. Bugs collect at edges, because a programmer writes \`<\` where the spec meant \`<=\`, or counts from the wrong end.

This is the signature-age function. A \`time_point\` is one moment in time, and subtracting two of them gives a duration.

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

For "at most 7 days old" the partitions are future dates (invalid), ages from 0 to 7 days (fresh), and ages over 7 days (stale). The boundaries to test:

| Age of signatures | Why | Expected |
|---|---|---|
| −1 second (in the future) | Just outside the valid range | Invalid |
| 0 (updated this second) | Lower edge | Fresh |
| 7 days − 1 second | Just inside | Fresh |
| Exactly 7 days | The edge itself | Fresh |
| 7 days + 1 second | Just outside | Stale |

"At most 7 days" means exactly 7 days is fresh. If a spec does not say, ask, then write the answer into the test name, such as \`ExactlySevenDaysIsFresh\`. For the registry value, the boundaries are 0, 1 and 2, plus the largest value, 4294967295.

Because \`now\` is a parameter, each test builds its times exactly:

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
        title: 'Negative tests and fail-closed behavior',
        body: `A **negative test** checks that the code behaves safely when an input is invalid or a dependency fails. A posture check in a security product should **fail closed**: when it cannot be sure, it reports Unknown or non-compliant, and never the safe answer. A false "On" lets an unprotected laptop onto the company network.

Negative cases for the Defender checks:

- The registry value is missing, has the wrong type (text instead of a number), or access is denied.
- WMI is unavailable, or does not answer within the time limit.
- The Defender service is stopped, or Defender is not installed at all (it can be removed from Windows Server).
- The signature date is in the future, or cannot be parsed.

With an injected fake, each failure is one line of setup. On a real machine most of them need admin rights and careful cleanup. Run them on VMs as integration tests only for the few cases where the real OS behavior is in doubt.`,
      },
      {
        title: 'State transitions',
        body: `Some behavior depends on history as well as the current input. Then you model the **states** and the **events** that move between them, and test each **transition**.

Suppose OESIS can watch Defender and call the vendor's callback when the state changes. Each \`Poll()\` reads the registry and compares the result with the last state.

| From | Event (next read) | To | Callback? |
|---|---|---|---|
| Start | reads 0 | On | Yes, first state |
| On | reads 0 | On | No |
| On | reads 1 | Off | Yes |
| Off | read fails | Unknown | Yes |
| Unknown | reads 0 | On | Yes |

Test each row with a fake whose value you change between \`Poll()\` calls, and a **spy** callback that records every call it receives. Test the "No" rows too. A watcher that calls back on every poll floods the vendor's product, and only the On to On row shows it.`,
      },
    ],
    example: {
      title: 'Choosing inputs for CheckSignatures',
      steps: [
        '**Partitions from the requirement.** Future dates (invalid), ages from 0 to 7 days (fresh), and ages over 7 days (stale).',
        '**Boundaries.** −1 s, 0, 7 days − 1 s, exactly 7 days, and 7 days + 1 s. Five tests, each with a stated reason.',
        '**Run them against the agent\'s version**, which was `return (now - last_update < kMaxAge) ? Freshness::Fresh : Freshness::Stale;` with no future check. Exactly 7 days returns Stale, so `ExactlySevenDaysIsFresh` fails, because the code uses `<` where the spec needs `<=`. The −1 s case returns Fresh, because a negative age is less than 7 days. A signature dated three years in the future would pass.',
        '**Observed result.** Two real bugs. The agent\'s 1-day and 30-day tests passed on both versions, because both values sit in the middle of a partition, far from any edge.',
        '**Close alternative.** Generating 20 random ages between 1 and 30 days gives more tests with the same blind spots. The chance of hitting exactly 7 days to the second is tiny, and no random age is negative.',
      ],
      result: 'Five chosen inputs found two bugs that two typical inputs missed, and each input can be justified from the requirement.',
    },
    agentMistake: `Agents tend to test round, typical values (1 day, 30 days) and the happy path. A subtler mistake is taking expected values from the code instead of from the spec. The agent runs the function, sees what it returns, and writes that into the assertion.

\`\`\`cpp
// Written by running the buggy code and copying its answer.
TEST(SignatureAge, SevenDays) {
  const Clock::time_point now = Clock::now();
  EXPECT_EQ(CheckSignatures(now - kMaxAge, now), Freshness::Stale);
}
\`\`\`

This looks like a boundary test, and it locks the bug in. Anyone who later fixes \`<\` to \`<=\` will see it fail, and may "fix" the code back.

To catch it, ask where each expected value came from. Every expected value must trace to a sentence in the requirement. Then compare the agent's tests with your partition and boundary table. A missing row is a missing test.`,
    verify: `- Write the partition and boundary table in the pull request (PR) description, one row per test, so a reviewer can see gaps at a glance.
- Mutate the comparison. Change \`<=\` to \`<\` and rerun; \`ExactlySevenDaysIsFresh\` must fail. Change \`last_update > now\` to \`last_update >= now\`; the age-0 test must fail, because a signature updated this second would become Invalid.
- For each negative test, check that the fake really produces the failure (for example, the value is not set) and that the expected result is the fail-closed one.`,
    misconception: {
      claim: 'More test cases means better testing, so 50 generated cases beat 5 chosen ones.',
      correction: 'Tests inside the same partition mostly repeat each other. Fifty ages between 1 and 30 days check the middle of two partitions fifty times and never touch the edge at 7 days or a future date. Good coverage of the input space comes from one case per partition, the boundaries and the failure cases, each chosen for a reason.',
    },
    recap: [
      'Split inputs into partitions that the spec treats the same, including invalid and failure partitions, and test one value from each.',
      'Bugs gather at edges, so test each boundary and the values just inside and just outside it.',
      'Negative tests check that a security check fails closed. State-transition tests check behavior that depends on history, including transitions that must do nothing.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'For "signatures must be at most 7 days old", which ages are the boundary values?',
        answer: '7 days − 1 second, exactly 7 days and 7 days + 1 second at the upper edge, plus 0 and −1 second at the lower edge. These are the points where a `<` versus `<=` mistake or a missing future-date check changes the answer. 1 day and 30 days are the nearest wrong choice. They are valid tests, but each sits in the middle of a partition, so the correct code and the buggy code both pass them.',
      },
      {
        kind: 'scenario',
        question: 'A WMI query for Defender\'s status can succeed with protection on, succeed with protection off, fail with access denied, or time out after 5 seconds. List the partitions and the expected result for each in a fail-closed design.',
        answer: 'Four partitions: success with protection on (On), success with protection off (Off), access denied (Unknown) and timeout (Unknown). Access denied and timeout give the same result but are separate partitions, because different code handles them and the timeout path must also stop waiting. A fake WMI client that returns "access denied" or "timed out" makes each one a fast unit test. Mapping failures to Off is the nearest wrong design, because it reports a state nobody observed. Mapping them to On is worse, because an unprotected device could pass.',
      },
      {
        kind: 'transfer',
        question: 'A Flutter form accepts a Vietnamese mobile number: exactly 10 digits, starting with 0. Choose partitions and boundary values.',
        answer: 'Partitions: valid (10 digits starting with 0), wrong length, wrong first digit, contains a non-digit, and empty. Boundaries on length: 9, 10 and 11 digits. Example tests: `0912345678` (valid), `091234567` (9 digits), `09123456789` (11 digits), `1912345678` (does not start with 0), `09123a5678` (a letter) and an empty string. One valid number plus one obviously wrong string is the nearest wrong plan, because it misses the off-by-one length errors where these validators usually break.',
      },
    ],
    sources: [
      { title: 'GoogleTest Advanced Topics (value-parameterized tests)', url: 'https://google.github.io/googletest/advanced.html' },
      { title: 'GoogleTest Primer', url: 'https://google.github.io/googletest/primer.html' },
    ],
  },

  'testing-flaky': {
    minutes: 34,
    problem: `In AnyPS5, a file lock test passed when it ran alone and sometimes aborted when the full suite ran in parallel with other builds, with no change to the code it tested. At OESIS the same thing happens at a larger scale. If 1,000 tests each fail by chance only 0.1% of the time, a full run has at least one false failure about 63% of the time (1 − 0.999^1000).

People then learn to press "rerun", and one day a real bug gets rerun away.`,
    sections: [
      {
        title: 'What makes a test flaky',
        body: `A **flaky test** passes and fails on the same code, with nothing changed. The cause is almost always something the test does not control. There are four usual families.

- **Timing.** The test sleeps for a fixed time, or uses a short timeout, and hopes another thread or process is done by then. On a loaded CI machine it sometimes is not.
- **Order and shared state.** One test leaves something behind (a file, a registry key, a global variable, a cached singleton) and another test depends on it. The suite passes in one order and fails in another.
- **Environment.** Time zone, locale, disk space, network, machine load, or another program. On Windows, an antivirus scanner (Defender itself) may briefly hold open a file the test just wrote, so deleting it fails. For OESIS, a Defender signature update during a test can change the very status the test reads.
- **A real bug.** The product has a **race condition**: two threads use shared data without a guaranteed order, so the result depends on which runs first. The test is right to fail sometimes.

The last family is why "it passed on rerun" proves nothing. For a security SDK, a race that reports On during a Defender update is a customer bug.`,
      },
      {
        title: 'Your three AnyPS5 fixes',
        body: `Three of your merged AnyPS5 PRs fixed timing flakiness. Each one is a pattern you can name in an interview. The numbers below come from the PR descriptions, so reread them before you quote them.

**#7887: the timeout was too close to normal.** The file lock test started a child process 12 times and waited at most 3 seconds for each. On a loaded machine, healthy children sometimes needed longer, so the test aborted although the locks worked. The fix raised the bound to 30 s. The worked example below walks through the evidence.

**#7669: a head start that was never there.** The positioned close test gave a reader thread a 300 µs head start with \`std::this_thread::sleep_for\`, so that \`close\` would land while a 32 MiB read held a lock. It needed at least one of 60 rounds to overlap that way. With the WinLibs toolchain on Windows, \`sleep_for\` below 1 ms returns at once. The underlying \`nanosleep\` converts the request to whole milliseconds, so 300 µs became 0. A probe measured 0.0 µs for 50, 300 and 999 µs sleeps. Close then raced the reader in every round, and a run where all 60 rounds lost the race failed. A reporter saw that in 5 of 30 runs on a VM. The fix used the project's precise sub-millisecond wait. With it, all 60 rounds overlapped in every one of 30 runs, against 56–60 on \`main\`. Be honest about one gap. The abort itself never happened on your machine (45 loaded runs of \`main\` passed), so your evidence is the sleep probe and the overlap count.

**#7670: measuring from the wrong moment.** The test started a writer thread that sleeps 50 ms and then writes, and required the main thread's blocking wait to last at least 40 ms. The clock started *after* the writer thread was created. If the main thread was preempted in between, part of the writer's 50 ms had already passed, so the measured wait came out short and the test failed. Under parallel load, 9 of 120 runs aborted. A timing probe caught 4 of those aborts, and all 4 had the same shape: \`start\` was taken 38.7–67.7 ms after creating the writer. The fix takes \`start\` before creating the thread, so the measured wait always includes the writer's sleep. The after-fix evidence is thin (3 of 3 passes), so the strong part of this story is the probe that showed the cause.

The lesson from all three: before changing a timeout, measure what the code actually waited. In #7669 the assumed sleep did not exist at all.`,
      },
      {
        title: 'Better fixes than a longer sleep',
        body: `A longer sleep makes every passing run slower and is still a guess. Prefer these fixes.

**1. Wait for the event, with a generous bound.** Have the other thread signal when it reaches the point you care about, and wait for that signal. The wait returns the moment the signal arrives, so a generous bound costs nothing on a passing run. #7887 has this shape: a bounded wait that ends when the child exits.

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

\`ASSERT_TRUE(got_lock)\` would be wrong here. It returns from the test while \`worker\` is still joinable, and destroying a joinable \`std::thread\` calls \`std::terminate\`.

**2. Inject a clock.** Code with timeouts or caches should ask an interface for the time. Tests pass a fake clock and move it forward instantly.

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

**3. Give every test its own state.** Create state in \`SetUp()\`, remove it in \`TearDown()\`, and use a unique temp folder or registry key per test. Run with \`--gtest_shuffle\` to expose order dependence. GoogleTest prints the random seed it used, and \`--gtest_random_seed=N\` replays that exact order.

**4. Measure the flake rate before and after.** Run many times under load. \`ctest --repeat until-fail:500 -j 16\` runs the suite in parallel, which adds load, and requires each test to pass 500 times in a row. \`./tests --gtest_filter=FileLock.* --gtest_repeat=1000\` repeats one group. Report the rate as failures over runs. Zero failures in *n* runs suggests, with about 95% confidence, a rate below 3/*n* (the "rule of three"), so 0 in 1,000 means under about 0.3%.

**5. Retry and quarantine only by policy.** An automatic retry hides real races. Allow it only when the cause is known and outside your control, such as a vendor's update server, and log every retry. **Quarantine** means moving a flaky test out of the PR gate (the checks that must pass before a pull request can merge) into a job that still runs but does not block merges, with a ticket, an owner and a deadline. Deleting the test or renaming it \`DISABLED_\` throws the signal away.`,
      },
    ],
    example: {
      title: '#7887, from symptom to fix',
      steps: [
        '**Symptom.** The file lock test aborted 3 times in one full `ctest --parallel 4` run while other builds were running. Run alone, it passed 4 of 4.',
        '**Evidence.** A local copy with timing logs ran under heavy load (8 copies of the test plus 12 busy processes). All 24 aborts took the timeout path, with the child timing out after 2999–3013 ms. Children that finished took 136–2684 ms.',
        '**Diagnosis.** The aborts were the timeout firing on healthy children. The 3 s limit sat only about 300 ms above the slowest normal child, so extra load pushed some children past it.',
        '**Decision.** Raise the bound to 30 s. Because the wait ends when the child finishes, passing runs keep their old speed. A child that truly hangs still fails the test, because the abort path is unchanged and CTest\'s 20 s timeout still applies. Under the same load, the change passed 24 of 24 runs, where `main` had aborted 48 of 48.',
        '**Close alternatives.** A fixed `sleep(5)` before checking would make every run 5 s slower and would still be a guess under heavier load. Wrapping the test in three retries would hide the problem, triple the cost of a real failure, and teach the team that red means "rerun".',
      ],
      result: 'The numbers showed that every failure was the timeout firing on a slow, healthy child. With that evidence, raising the bound is a fix. Without it, the same change would only be a guess, and it could hide a real hang or a slowdown.',
    },
    agentMistake: `Agents "fix" flaky tests in ways that make them green and less useful:

\`\`\`cpp
// Before
EXPECT_LT(elapsed, std::chrono::milliseconds(100));
// Agent's "fix": the test can no longer catch a slow wait
EXPECT_LT(elapsed, std::chrono::seconds(10));
\`\`\`

Other common moves are adding \`sleep_for\` before a check, raising every timeout in the file, wrapping the body in a retry loop, catching and ignoring an exception, and renaming the test \`DISABLED_...\`. Each one hides the symptom.

Your #7887 change looks similar to the example above. The difference is that it raised the limit of a wait that ends early, and what the test asserts stayed the same. The agent's change loosened the assertion itself.

To catch these, ask for the root cause in one sentence, backed by evidence: timing logs, the failing order and seed, or the flake rate before and after. Any change to an assertion or a timeout needs its own reason in the PR. Treat a new \`sleep_for\` in a test as a question to answer, unless the delay is the thing being tested.`,
    verify: `- Reproduce first. Run the test in a loop under load until it fails, and record the rate, such as 24 failures in 1,000 runs.
- After the fix, run the same number of times under the same load. Expect 0, and state what that means with the rule of three.
- Run the whole suite with \`--gtest_shuffle --gtest_repeat=20\` to find order dependence.
- Build with ThreadSanitizer (\`-fsanitize=thread\` on Clang or GCC), which reports data races while the tests run.
- Check that passing runs did not get slower. A bound that is only used on the failure path should not change the passing time.`,
    misconception: {
      claim: 'If a test passes when you rerun it, the failure was the environment, and the product is fine.',
      correction: 'A passing rerun only shows that the failure is intermittent. The cause can still be a race in the product, and races are exactly the bugs that appear one time in a hundred. Treat a flaky test as a bug report with a missing diagnosis: reproduce it, find the cause, then decide whether the test or the product needs the fix.',
    },
    recap: [
      'Flaky tests come from timing, order and shared state, the environment, or real races in the product.',
      'Wait for events with a generous bound, inject clocks, isolate state, and measure the flake rate before and after a fix.',
      'Your #7887 fix raised a bound that only matters on the failure path, backed by timing evidence, so passing runs stayed fast.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why did raising the wait from 3 s to 30 s in #7887 not slow down passing runs?',
        answer: 'Because 30 s is an upper bound on a wait that ends as soon as the child finishes. Healthy children still finish in 136–2684 ms, and the test moves on at that moment. Only a run where the child hangs waits longer. The nearest wrong answer is "the test became ten times slower". That would be true for a fixed sleep, and it does not apply to a bounded wait.',
      },
      {
        kind: 'scenario',
        question: 'A test passes alone, but fails about 1 run in 10 when the full suite runs with `--gtest_shuffle`. What is the likely cause, how do you reproduce it, and what is the fix?',
        answer: 'Order dependence. An earlier test leaves state behind, such as a value in a shared fake, a global cache or a temp file, and this test only passes when that test has not run first. Rerun with the seed GoogleTest printed, using `--gtest_random_seed=N`, then narrow down which earlier test matters. Fix it by giving each test fresh state in `SetUp()` and cleaning up in `TearDown()`. Adding a sleep is the nearest wrong fix, because time has nothing to do with this failure.',
      },
      {
        kind: 'transfer',
        question: 'A Dart unit test checks a search box\'s 300 ms debounce by awaiting `Future.delayed(Duration(milliseconds: 400))`, and it fails now and then on slow CI machines. What is the better fix?',
        answer: 'Control time instead of waiting for it. The `fake_async` package runs the code in a zone where `async.elapse(const Duration(milliseconds: 400))` moves timers forward instantly, or the debouncer can take an injected clock or timer factory. The test becomes exact and takes microseconds. Raising the delay to 2 seconds is the nearest wrong fix. Every run gets slower, and it is still a guess on a very slow machine.',
      },
    ],
    sources: [
      { title: 'AnyPS5 #7887: wait up to 30 s for the file lock test\'s child process', url: 'https://github.com/boykopovar/AnyPS5/pull/7887' },
      { title: 'AnyPS5 #7669: give the positioned close test a real 300 us head start', url: 'https://github.com/boykopovar/AnyPS5/pull/7669' },
      { title: 'ctest(1) manual (--repeat, -j, --schedule-random)', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
    ],
  },

  'testing-mutation': {
    minutes: 28,
    problem: `A coverage report says the posture logic in OESIS has 100% line coverage. A week later a bug ships: devices with Defender on but signatures three weeks old are reported compliant. Every line of the function ran during the tests, so how did the bug hide?

You need a way to measure whether the tests would notice wrong code, and the habit of proving that each new test can fail.`,
    sections: [
      {
        title: 'What coverage measures',
        body: `**Code coverage** is the share of the code that ran while the tests ran. Tools add counters at compile time, for example \`--coverage\` with GCC or Clang plus \`gcov\` or \`gcovr\`, or Clang's source-based coverage with \`llvm-cov\`.

- **Line coverage** is the share of lines that ran at least once.
- **Branch coverage** is the share of branch outcomes that ran. Every \`if\` has two outcomes, true and false, and \`&&\` and \`||\` add more, because the right side may be skipped.

Here is the posture rule:

\`\`\`cpp
bool IsCompliant(RtpState rtp, bool signatures_fresh) {
  return rtp == RtpState::On && signatures_fresh;
}
\`\`\`

One test with \`(On, true)\` runs the only line, so line coverage is 100%. Branch coverage is lower, because \`rtp == RtpState::On\` was never false and \`signatures_fresh\` was never false.

Coverage tells you that code **ran**. It says nothing about whether a test **checked** the result. This test gives the function 100% line and branch coverage and can never fail:

\`\`\`cpp
TEST(Posture, AllCombinations) {
  for (RtpState s : {RtpState::On, RtpState::Off, RtpState::Unknown})
    for (bool fresh : {true, false})
      IsCompliant(s, fresh);   // nothing is checked
}
\`\`\`

Coverage is still useful in one direction. A line with 0% coverage is certainly untested. Use coverage to find gaps, and use something else to judge the tests that exist.`,
      },
      {
        title: 'Mutation testing: testing the tests',
        body: `**Mutation testing** checks whether your tests notice wrong code. A tool makes many small deliberate changes to the product code, one at a time. Each changed version is a **mutant**. Typical changes turn \`==\` into \`!=\`, \`&&\` into \`||\`, \`<=\` into \`<\`, replace a condition with \`true\`, or remove a function call. The tool runs the tests against every mutant.

- If at least one test fails, the mutant is **killed**. The tests noticed.
- If every test passes, the mutant **survived**. Either a test is missing or too weak, or the mutant is **equivalent**: it changes the code without changing behavior, so no test could ever kill it.
- The **mutation score** is killed mutants divided by all mutants.

An equivalent mutant: \`*v == 0\` changed to \`*v <= 0\`. The value is unsigned, so it can never be below 0, and the two lines mean the same. You mark such mutants as equivalent and move on.

For C and C++, **Mull** is an open-source mutation testing tool built on **LLVM**, the compiler toolkit behind Clang. It builds the mutants into one test binary, each hidden behind a switch, then its \`mull-runner\` tool runs your tests once per mutant and reports the survivors.

Mutation testing is slow, because the tests run once per mutant. Teams usually run it on the files a PR changed, or nightly, and rarely on the whole codebase for every commit.`,
      },
      {
        title: 'The one-mutant check you already do',
        body: `In AnyPS5, many of your bug-fix PRs record the new test **red on main with only the test change**, then green with the fix (#7883 is one example). That is mutation testing with one hand-made mutant, the old buggy code. It proves the test can detect the bug it was written for. A test that passes on main without the fix does not test the fix.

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

\`git stash push -- <file>\` sets aside the uncommitted changes to that one file, and \`git stash pop\` brings them back. When the fix is already committed, as in an agent's PR, use \`git checkout main -- src/defender_check.cpp\` to put main's version of the file in place, and \`git checkout HEAD -- src/defender_check.cpp\` to restore the fix.`,
      },
    ],
    example: {
      title: 'Hunting a survivor in IsCompliant',
      steps: [
        '**Suite.** Two tests: `(On, true)` must be compliant, and `(Off, true)` must not be. Both check the return value. Line coverage is 100%.',
        '**Mutant.** Replace `signatures_fresh` with `true`, so the function becomes `rtp == RtpState::On && true`. Run the suite. Both tests pass, so the mutant survived.',
        '**Diagnosis.** No test has protection on with stale signatures, the one case where `signatures_fresh` decides the answer. That is exactly the bug that shipped.',
        '**Decision.** Add `StaleSignaturesFailEvenWithProtectionOn` with `EXPECT_FALSE(IsCompliant(RtpState::On, false));`. Rerun against the mutant. The new test fails, so the mutant is killed. Restore the real code and the suite passes.',
        '**Close alternative.** A 100% branch coverage target would push someone to call `IsCompliant(RtpState::On, false)`, but a call with no assertion, like the loop test above, satisfies it. The branch would be covered and the mutant would still survive.',
      ],
      result: 'Coverage said every line ran. The surviving mutant showed which behavior no test checked, and one assertion closed the gap.',
    },
    agentMistake: `When an agent is told to raise coverage, it writes tests that run code and check little:

\`\`\`cpp
TEST(DefenderCheckBasic, NoThrow) {
  FakeRegistry registry;
  DefenderCheck check(registry);
  EXPECT_NO_THROW(check.RealTimeProtection());   // runs the code, checks no result
}
\`\`\`

Coverage goes up, and the test still passes if the function returns the wrong state. Other signs are assertions that are always true, expected values copied from the current output, and an assertion weakened when a test turns red.

On an agent's bug-fix PR, the most important check is the one you made routine in AnyPS5. Does the new test fail on main without the fix? Agents often write the test after the fix and only check that it is green, so it may pass either way.`,
    verify: `- For a bug fix, run the new test on main without the fix and confirm it fails. Then run it with the fix and confirm it passes. Put both outputs in the PR.
- For any test, break one line it is meant to guard (flip a comparison, delete a condition) and confirm it fails. This is the curriculum's "change one line of the code; a test should fail".
- Run Mull on the changed files and read every survivor. Each one is a missing test, a weak assertion, or an equivalent mutant you can explain.
- Use the coverage report to find code that no test runs at all. Treat the percentage as a floor, never as proof.`,
    misconception: {
      claim: '100% coverage means the code is fully tested.',
      correction: '100% coverage means every line (or branch) ran during some test. A line can run inside a test that checks nothing, or that checks a different value. Whether the tests would catch a wrong change is a separate question, answered by mutation testing or by the manual red-before-fix check.',
    },
    recap: [
      'Line coverage counts lines that ran, and branch coverage counts true and false outcomes that ran. Neither shows that a result was checked.',
      'Mutation testing changes the code on purpose. Killed mutants show the tests notice; survivors show a missing or weak test, or an equivalent mutant.',
      'A test that is red on main with only the test change is a one-mutant check that it can detect the bug it targets.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A mutant changes `<=` to `<` in `CheckSignatures`, and every test passes. What are the two possible explanations, and how do you tell them apart?',
        answer: 'Either a boundary test is missing (no test uses an age of exactly 7 days), or the mutant is equivalent. Tell them apart by trying to write a test that gives different results for the two versions. Here an age of exactly 7 days does, so the mutant is not equivalent and the suite is missing that boundary test. Calling it equivalent without trying is the nearest wrong move, because it hides a real gap.',
      },
      {
        kind: 'scenario',
        question: 'An agent\'s PR fixes a bug in `DefenderCheck` and adds a test. CI is green and the fixed line shows as covered. How do you confirm the test actually guards the fix?',
        answer: 'Run the new test against main\'s version of the code, for example after `git checkout main -- src/defender_check.cpp`, and confirm it fails. Then restore the fix with `git checkout HEAD -- src/defender_check.cpp` and confirm it passes. If the test passes on main, it does not detect the bug, however green CI is. Checking the coverage report is the nearest wrong method. It shows that the fixed line ran, and says nothing about whether an assertion would notice if that line were wrong.',
      },
      {
        kind: 'transfer',
        question: 'Your Flutter project reports 90% coverage from `flutter test --coverage`. Without a mutation tool, how do you judge whether the tests are good?',
        answer: 'Do mutation testing by hand on the code that matters most. Pick a few important functions, flip a condition or change a constant, run the tests, and see whether any fail. Read the tests for real assertions whose expected values come from requirements. Raising the coverage target is the nearest wrong answer, because it rewards running code, which an assertion-free test also does.',
      },
    ],
    sources: [
      { title: 'Mull documentation (mutation testing for C and C++)', url: 'https://mull.readthedocs.io' },
      { title: 'gcov, a test coverage program (GCC manual)', url: 'https://gcc.gnu.org/onlinedocs/gcc/Gcov.html' },
      { title: 'Source-based code coverage (Clang)', url: 'https://clang.llvm.org/docs/SourceBasedCodeCoverage.html' },
    ],
  },

  'testing-ci': {
    minutes: 30,
    problem: `OPSWAT describes OESIS as one SDK for Windows, macOS and Linux that supports thousands of third-party applications. Assume it also ships for both x64 and ARM processors. A developer opens a pull request that changes Defender detection.

Before it merges, someone has to know that it still builds and passes everywhere it is supported. Nobody can check that by hand on every change, and running every combination on every change would take days.`,
    sections: [
      {
        title: 'CI and the pull request gate',
        body: `**Continuous integration (CI)** is the practice of merging small changes into the main branch often, while a server automatically builds and tests every change. Problems show up within minutes and point to one small change, before they pile up.

- A **pull request (PR)** is a proposed change that others review before it is merged.
- A **pipeline** is the ordered list of automatic steps for a change: build, unit tests, sanitizer builds, integration tests, packaging.
- A **job** is one unit of that work, and a **runner** is the machine that runs it. Runners are either hosted by the CI service or **self-hosted**, meaning your own machines or VMs. An SDK that needs licensed third-party antivirus products installed will need self-hosted VMs.
- A **PR gate** is the set of checks that must pass before a PR can merge. On GitHub it is a branch protection rule with **required status checks**.

A good gate is fast enough that people wait for it (often under about 30 minutes), reliable enough that red means a real problem, and relevant to what the PR changed. Slower, wider testing runs after merge, for example every night.`,
      },
      {
        title: 'Test matrices',
        body: `A **test matrix** lists dimensions, such as OS, OS version, CPU architecture, compiler, build type and third-party product version, and runs one job for each combination. In **GitHub Actions**, GitHub's built-in CI service, workflows are YAML files (a plain-text configuration format) in \`.github/workflows/\`. A matrix looks like this:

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

- Three OS values times two build types gives six jobs, which run in parallel. Pin exact images, such as \`windows-2022\`, when you need repeatable results.
- \`fail-fast: false\` keeps the other jobs running when one fails. For a cross-platform SDK you want to see every platform that broke, and the default would cancel the rest after the first failure.
- \`include\` and \`exclude\` add or remove single combinations.
- \`ctest\` exits with a non-zero code when a test fails, which fails the step and the job.

The hard part is size. Several Windows, macOS and Linux versions, two architectures, and thousands of third-party products with many versions each make far too many combinations to run on every PR. Teams cut it down in four ways.

1. **Tiers.** The PR gate runs the build on every platform, all unit tests, and a few **smoke tests**, quick integration checks that the main paths work at all. Nightly runs a wide matrix on VMs. Releases run the full certification set.
2. **Change-based selection.** A PR that touches Defender detection runs the Defender integration rows on every supported Windows version, and skips the macOS firewall rows.
3. **Pairwise selection.** Pairwise (all-pairs) testing picks combinations so that every pair of values, such as (Windows 10, ARM) or (ARM, third-party antivirus present), appears in at least one job. Many configuration bugs need only two settings to interact, and the number of jobs drops sharply.
4. **Risk.** Run the most-installed product versions and the newest vendor releases first, because that is where most customers and most new breakage are.`,
      },
      {
        title: 'Keeping the matrix trustworthy',
        body: `- **Clean state.** Each integration job starts from a VM **snapshot**, a saved copy of the machine's disk and memory, and reverts afterwards. Leftovers from one run cannot change the next.
- **Pinned versions.** Keep the installer for each third-party product version in a cache, so a job tests exactly the version its name says.
- **Recorded environment.** Each job prints the OS build, the product versions and the SDK commit at the start. A failure report then has its environment for free.
- **Readable results.** Save machine-readable results, such as \`--gtest_output=xml:results.xml\` or \`ctest --output-junit results.xml\`, plus logs, as job **artifacts** (files kept after the job ends). A dashboard of pass rate per matrix cell shows when one OS or product version starts failing.
- **New vendor versions.** When a third-party product ships an update, add it to the matrix quickly. An update can move a registry key or rename a service, and OESIS must keep up.`,
      },
    ],
    example: {
      title: 'Designing the checks for a Defender detection PR',
      steps: [
        '**Inputs.** The PR changes `defender_check.cpp`. Supported targets include two current Windows 11 releases, Windows 10 on extended support and Windows Server 2022, on x64 and ARM. Defender can run alone or next to a third-party antivirus, with tamper protection on or off.',
        '**Decision for the PR gate.** Build on all three OS families, run all unit tests, and run the Defender integration tests on two Windows VMs: a current Windows 11 with Defender alone, and Windows 10 with a third-party antivirus installed. Target about 25 minutes.',
        '**Decision for nightly.** Every supported Windows version and architecture, times Defender alone or with each of the most common third-party antivirus products, times tamper protection on and off.',
        '**Observed result.** Each PR gets feedback in about 25 minutes. One night the Server 2022 row fails. Only a handful of PRs merged that day, so rerunning that row on each merge commit finds the PR that caused it by the morning.',
        '**Close alternatives.** Running the full nightly matrix on every PR would take hours per PR, so developers would batch changes into large PRs that are harder to review and harder to trace when something breaks. Running only Windows 11 on PRs, with nothing nightly, would miss the Server-only failure until a customer found it.',
      ],
      result: 'A fast gate plus a wide nightly matrix gives quick feedback on each change and broad coverage every day. The nightly failure is cheap to trace because each day\'s changes are few and small.',
    },
    agentMistake: `Asked to "make CI pass", an agent may edit the pipeline instead of the code:

\`\`\`yaml
      # "|| true" turns every test failure into success
      - run: ctest --test-dir build --output-on-failure || true
        # a failing step no longer fails the job
        continue-on-error: true
\`\`\`

Other moves are removing a failing matrix row ("drop macOS for now"), adding a filter that skips the failing tests, or caching a build folder so a changed file is not rebuilt.

Review every change to \`.github/workflows/\`, CMake test registration and test filters as carefully as product code. Compare the number of jobs and the number of tests run before and after the PR. CTest prints a line such as \`100% tests passed, 0 tests failed out of 412\`, and a drop in that count needs an explanation.`,
    verify: `- Prove the gate really gates. Push a branch with one deliberately failing test, and confirm the PR shows a red required check and cannot merge. Then delete the branch.
- Check that each job ran where its name says. Print the OS version and product versions at the start of each job and read them once.
- Track the test count per job across runs, so a silently skipped suite gets noticed.
- Time the gate. If it creeps past what people will wait for, move slow tests to nightly before the gate starts being ignored.`,
    misconception: {
      claim: 'The safest pipeline runs every test on every combination for every PR.',
      correction: 'Running everything everywhere makes each PR wait for hours. People respond by batching changes into big PRs, merging around the gate, or ignoring red runs, and each of these reduces safety. Safety comes from layers: a fast, reliable gate for every PR, wide matrices nightly, and full certification before a release.',
    },
    recap: [
      'CI builds and tests every change automatically. A PR gate is the set of required checks that must pass before a merge.',
      'A test matrix runs one job per combination of OS, architecture, build type and third-party version, and `fail-fast: false` shows every broken cell.',
      'Matrices grow too large to run on every PR, so split them into tiers and choose combinations by change, pairwise coverage and risk.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'What does `fail-fast: false` change in a GitHub Actions matrix, and why do you usually want it for OESIS?',
        answer: 'With the default, `fail-fast: true`, GitHub cancels the remaining matrix jobs when one fails. With `false`, every job runs to the end. For a cross-platform SDK you want every platform that broke, because a Windows-only failure and a failure on all three OS families point to different causes. Keeping the default is the nearest wrong choice. It saves runner time and hides that pattern.',
      },
      {
        kind: 'scenario',
        question: 'A popular third-party antivirus released a new version yesterday, and customers say OESIS now reports it as "not running". All CI checks are green. What do you change in testing?',
        answer: 'Add the new version to the VM images and the matrix, and write an integration test that installs it and checks that OESIS reports it as running. Confirm that test fails before the fix. Run it in the gate for PRs that touch that product\'s detection code, and in the nightly matrix. Also set up a way to notice new vendor releases, so the matrix is updated before customers notice. A unit test with a fake alone is the nearest wrong answer, because the bug is about what the real product now does on disk, and a fake can only copy that once you already know it.',
      },
      {
        kind: 'transfer',
        question: 'Your Flutter app supports Android 8 to 15 and three iOS versions. Design the PR gate and the nightly run.',
        answer: 'PR gate: run unit and widget tests once on a Linux runner, because they do not depend on the phone\'s OS; build the Android app, and the iOS app on a macOS runner; run the integration tests on two emulators or simulators, the oldest and the newest supported versions. Nightly: run the integration tests across more OS versions and screen sizes, or on a device farm. Running widget tests on every OS version is the nearest wrong plan, because it multiplies the cost and adds no information.',
      },
    ],
    sources: [
      { title: 'GitHub Actions documentation', url: 'https://docs.github.com/en/actions' },
      { title: 'ctest(1) manual', url: 'https://cmake.org/cmake/help/latest/manual/ctest.1.html' },
    ],
  },

  'testing-howto': {
    minutes: 32,
    problem: `"How would you test this?" is the most common SDET interview question. The interviewer names something small, such as "a function that reports whether Windows Defender real-time protection is on", and listens for two to five minutes.

A long list of random ideas sounds junior. A clear structure that starts from the requirement and ends with CI and monitoring sounds like someone who has done the job.`,
    sections: [
      {
        title: 'A structure you can reuse',
        body: `Say the plan in one sentence first, so the interviewer can steer: "I'll clarify what *on* means, list the inputs, go level by level, and finish with automation and monitoring." Then walk through it.

1. **Clarify the requirement.** What exactly does the function promise, and what should it return when it cannot tell? Ask two or three questions, then state your assumptions out loud.
2. **Identify inputs and dependencies.** What data decides the answer, where does it come from, and what can fail on the way?
3. **Unit tests with fakes.** Put each OS dependency behind an interface. Cover each partition, the boundaries and the failure cases, in milliseconds.
4. **Integration tests on real OS VMs.** Check your beliefs about Windows against real Windows.
5. **A matrix.** OS versions × Defender versions × third-party antivirus present or not, plus admin versus standard user.
6. **Negative and failure cases on real machines.** WMI unavailable, permission denied, service stopped, tamper protection on, and timing during a signature update.
7. **Automation and CI.** Which tests gate every PR, and which run nightly.
8. **Monitoring.** What you would watch after release to find what testing missed.

Keep each step short. The interviewer will dig into one or two, so let them choose.`,
      },
      {
        title: 'What "on" means for Defender',
        body: `Step 1 matters most here, because Defender's state has several layers.

- **Setting versus running.** Real-time protection can be switched on in settings while Defender is not the active antivirus. When another antivirus registers with Windows, Defender normally steps back and turns its own real-time protection off, or, on devices managed with Microsoft Defender for Endpoint, runs in passive mode.
- **Policy.** An administrator can force the setting through **Group Policy**, Windows' central settings system for managed computers. That overrides what the user sees.
- **Tamper protection.** This feature blocks changes to Defender settings made from outside the Windows Security app, such as a script writing the registry. It matters for any test that tries to switch protection off.
- **Temporarily off.** A user can switch real-time protection off in Windows Security, and Windows turns it back on by itself after a short time.

Windows exposes the state in several places: the registry, **Windows Security Center** (the part of Windows that tracks which security products are installed and healthy), and **WMI**, the Windows service that answers queries about the system. The WMI class \`MSFT_MpComputerStatus\`, the same data PowerShell's \`Get-MpComputerStatus\` shows, has properties such as \`RealTimeProtectionEnabled\` and \`AMRunningMode\`, which reads \`Normal\`, \`Passive\` or another mode.

Good clarifying questions:

- "Do you mean the setting, or protection that is actually running?"
- "If another antivirus is active and Defender is passive, should we report Off, or Not applicable?"
- "When we cannot tell, should we return Unknown? I'd want that, because a false On lets an unprotected device in."`,
      },
      {
        title: 'Model answer, about two minutes spoken',
        body: `> First I'd pin down what "on" means. Is it the setting, or protection that's actually running? If another antivirus is active, Defender usually steps back, so should we report Off, or something like Not applicable? And when we can't tell, I'd return Unknown, never On, because a false On lets an unprotected device onto the network. So I'll assume three results: On, Off and Unknown.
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

That is about 300 words, or two minutes at a calm pace. Learn the order, and say it in your own words.`,
      },
    ],
    example: {
      title: 'Turning one clarifying answer into tests',
      steps: [
        '**Question.** You ask: "If another antivirus is active and Defender is passive, what should we report?" The interviewer answers: "Off, because Defender is not protecting the device."',
        '**New partition.** "Defender passive" joins "setting on", "setting off", "unexpected value" and "cannot read". Its expected result is Off, even if the setting itself says on.',
        '**Tests at each level.** A unit test with a fake status source (the WMI version of `FakeRegistry`) that returns `AMRunningMode = Passive` and `RealTimeProtectionEnabled = True` expects Off. An integration test on a Windows VM with a third-party antivirus installed checks which values real Windows reports in that case. The matrix gains a row: each Windows version × "third-party antivirus present".',
        '**Observed result.** One answer added exactly the tests it implies, at the levels where they belong, and each test has an expected result taken from the requirement.',
        '**Close alternative.** Skipping the question and assuming "setting on means On" gives a plan that looks complete. It has no test for a machine where another antivirus is active, so a function that reports On while Defender is passive would pass every test.',
      ],
      result: 'Clarifying first is what makes the plan correct. Each answer becomes a partition, each partition becomes tests at the right levels, and the expected results come from the requirement instead of from guesses.',
    },
    agentMistake: `Asked "How would you test X?", an agent (or a nervous candidate) usually produces a long flat list: test when on, test when off, test invalid input, test performance, test security. Watch for these gaps:

- No clarifying step, so the meaning of "on" is assumed and the passive case is missing.
- Tests that depend on the CI machine's own Defender state, which makes them flaky and Windows-only.
- Cases with no way to create them, such as "simulate Defender corruption", with nothing said about how.
- Only happy paths, or failure cases without an expected result.

When you review an agent's test plan, require three things for every case: its level, how the state is created, and the expected result with the requirement it comes from.`,
    verify: `- Say the model answer out loud against a two-minute timer. Record it once and listen for missing steps.
- Run \`Get-MpComputerStatus | Select-Object RealTimeProtectionEnabled, AMRunningMode\` in PowerShell on your own Windows machine, so you have seen the real values you talk about.
- Reuse the structure on a new object, such as "the firewall is on" or "the disk is encrypted", without notes.
- Ask an agent to play the interviewer and dig into one step with three follow-up questions.`,
    misconception: {
      claim: 'The best answer lists as many test cases as possible.',
      correction: 'Interviewers score structure, priorities and reasoning. Twenty unordered cases suggest you have not decided which ones matter or where they run. A few cases per level, each with a reason, plus a clear split between the PR gate and nightly, is a stronger answer and fits in two minutes.',
    },
    recap: [
      'The structure: clarify, inputs and dependencies, unit tests with fakes, integration on real VMs, matrix, failure cases, CI, monitoring.',
      'For Defender, "on" has layers: setting, running, policy, passive mode and tamper protection. Ask which one the function promises, and what to return when unsure.',
      'Every case needs a level, a way to create the state, and an expected result from the requirement.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Why ask what the function should return when it cannot read the state, before you list any tests?',
        answer: 'Because that answer is the expected result of every failure test: access denied, WMI timeout, service stopped. In a security product, returning On when unsure would let an unprotected device in, so Unknown (fail closed) is usually right, and you confirm it with the interviewer. Choosing Off without asking is the nearest wrong move. It sounds safe, but it reports a state nobody observed, and the vendor may treat Off and Unknown differently.',
      },
      {
        kind: 'scenario',
        question: 'The interviewer says: "You get 10 minutes of CI per pull request. Which of your tests run there?"',
        answer: 'All unit tests, because they take seconds and cover the logic and failure cases with fakes. A build on each OS family. One or two Windows VM smoke tests, such as Defender alone on a current Windows 11, plus the third-party antivirus case if the PR touches detection. The full matrix of OS × Defender version × third-party antivirus runs nightly on VM snapshots. Picking a random slice of the matrix for each PR is the nearest wrong answer, because results change from run to run and nobody knows what was covered.',
      },
      {
        kind: 'transfer',
        question: 'Apply the structure to "a function that reports whether BitLocker disk encryption is on". Give the clarifying questions and two failure cases.',
        answer: 'Clarify: does "on" mean fully encrypted, or also "encryption in progress"? What about "protection suspended", which Windows allows during some updates? Which drives count, only the system drive or every fixed drive? Inputs: Windows reports BitLocker status through WMI, and reading it may need admin rights. Failure cases: the process runs without admin rights and the query is denied (expect Unknown), and the drive is halfway through encrypting (expect whatever the clarified requirement says). Then the same levels: unit tests with a fake status source, VMs with a virtual TPM (the security chip BitLocker normally keeps its keys in) for integration, a matrix of Windows versions, and nightly CI. Starting with "encrypt a drive and check true" is the nearest wrong answer, because it skips the in-progress and suspended states, where most bugs will be.',
      },
    ],
    sources: [
      { title: 'Get-MpComputerStatus (Microsoft Learn)', url: 'https://learn.microsoft.com/en-us/powershell/module/defender/get-mpcomputerstatus' },
      { title: 'The Practical Test Pyramid (Ham Vocke, martinfowler.com)', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
    ],
  },

  'testing-bug-report': {
    minutes: 24,
    problem: `A nightly integration job fails. On one Windows Server VM, OESIS reports Defender real-time protection as Unknown. You could write "Defender check broken on Server, see nightly log". Or you could write a report that lets a developer in another time zone reproduce the problem in ten minutes.

In an SDK team the next reader may also be a vendor's support engineer, who knows nothing about your lab.`,
    sections: [
      {
        title: 'What a report needs, and why',
        body: `A **bug report** is a written record of one problem that someone else can act on without asking you questions. Each part removes a question the developer would otherwise have to ask.

| Part | What to write | Why |
|---|---|---|
| Title | What is wrong, where, under what condition | People can find it in a list and triage it (sort it by urgency) |
| Environment | OS edition and build, architecture, SDK version and commit, Defender version, third-party products, user or admin, VM image | Many OESIS bugs exist on one OS build or one product version only |
| Steps to reproduce | Numbered, from a clean state, exact commands | A developer can follow them without guessing |
| Expected vs actual | Expected from the requirement or docs, with the source; actual exactly as seen | Shows what is wrong, and sometimes shows the expectation was wrong |
| Frequency | 5 of 5 runs, or 1 of 20 | Tells the developer how hard reproduction will be |
| Logs and attachments | The few relevant lines quoted, the full log attached | Points at the evidence without making people read 2,000 lines |
| Regression info | Last good version, first bad version | For a **regression** (something that used to work), shrinks the search to a few commits |
| Impact | Who is affected and how badly | Feeds severity and priority |

**Severity** is how bad the effect is; a device wrongly allowed onto a network is high. **Priority** is how soon the team will fix it, decided from severity, customer impact and the schedule.

One report covers one problem. If you find two, file two and link them.`,
      },
      {
        title: 'The smallest reproducing case',
        body: `The **smallest reproducing case** (or minimal repro) is the shortest set of steps and inputs that still shows the bug. Fewer steps mean fewer suspects and a faster fix.

- **Vary one thing at a time.** Admin or standard user? Server or Windows 11? Third-party antivirus present or not? Each answer either removes a suspect or belongs in the title.
- **Replace the big setup with a small program.** Instead of the vendor's VPN client, use a 10-line program that calls the SDK and prints the result.
- **Turn it into a failing test** when you can. A failing test is the most precise report there is, and after the fix it guards against the bug coming back.
- **Find the first bad version.** \`git bisect\` binary-searches the commit history. You mark one commit good and one bad. It checks out the commit halfway between, you (or a script) say whether that one is good or bad, and it repeats until it names the first bad commit.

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
        body: `Keep what you observed apart from what you think caused it. Observations are steps, outputs and log lines that anyone can check. A hypothesis is useful too, but label it, because a wrong cause written as fact sends the developer down the wrong path.

A report for the nightly failure might look like this:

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
        '**Observe.** The nightly Server 2022 job reports Unknown. You revert the VM and run it again by hand: Unknown, 5 times out of 5. The bug is real and reproducible.',
        '**Vary one thing at a time.** As administrator on the same VM, the result is On. As a standard user on a Windows 11 VM, it is Unknown. So the trigger is the standard-user account, on any Windows version. The job only looked Server-specific because it was the only nightly job that ran as a standard user.',
        '**Shrink.** Replace the 400-test nightly suite with `defender_probe.exe`, a 10-line program. Build 2026.10.27 returns On and build 2026.10.28 returns Unknown, and `git bisect` between them names one commit.',
        '**Write.** Fill in the report above. The title names the real condition (standard users), and the hypothesis is labeled as unconfirmed.',
        '**Close alternative.** "Defender check broken on Server 2022, see nightly log." A developer tries it on a Server VM as administrator, sees On, and closes the ticket as "cannot reproduce". The bug ships.',
      ],
      result: 'Varying one factor at a time moved the title from the wrong suspect (Server) to the real condition (standard user). The small probe and the build range let a developer reproduce and locate the bug in minutes.',
    },
    agentMistake: `Agents are useful for drafting reports from logs, and they make predictable mistakes:

- They state a root cause as fact ("caused by a race in the cache") with no evidence.
- They paste hundreds of log lines without pointing at the one that matters.
- They leave out the environment, or fill it with versions that look right but were never checked.
- They write "reproduced" after reading the code, without running anything.
- They merge two different failures into one report.

Check that every statement traces to a step, an output or a log line you can point to, and that the hypothesis is labeled. Then follow the steps yourself on a clean snapshot, exactly as written.`,
    verify: `- Follow your own steps on a freshly reverted VM, reading only the report. If you needed anything that is not written there, add it.
- Ask a teammate to reproduce from the report alone, and note every question they ask. Each question is a missing line.
- If you attached a failing test, run it on the last good build and on the first bad build. It should pass on the first and fail on the second.
- Remove one step at a time and check the bug still reproduces, until no step can be removed.`,
    misconception: {
      claim: 'A longer report with every log line in it is more helpful.',
      correction: 'Length does not help a developer. A report helps when it reproduces quickly and points at the evidence. Attach the full logs, quote the two or three lines that matter in the report itself, and cut every step that is not needed to see the bug.',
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
        answer: 'The developer needs to know what correct looks like and where that comes from, such as Windows Security showing protection on. Sometimes the bug is in the expectation, because the requirement is unclear, and a cited source lets the team settle that quickly. "The result is wrong" is the nearest wrong form, because it forces the developer to guess what you expected.',
      },
      {
        kind: 'scenario',
        question: 'A bug appears in about 1 run out of 20. What do you put in the report so it is still actionable?',
        answer: 'State the frequency (for example, 3 failures in 60 runs) and give the exact command to run it in a loop. Describe the conditions that make it more likely, such as machine load, parallel jobs or a Defender update running. Attach logs from one failing and one passing run so the developer can compare them, and include the shuffle seed if test order matters. "Intermittent, cannot reproduce" is the nearest wrong report. It may be true, and it still gives the developer nothing to start from.',
      },
      {
        kind: 'transfer',
        question: 'A Lumist user writes to support: "onboarding is broken". What are the first three things you ask, and why?',
        answer: 'Ask which device, OS version and app version they use, because many bugs exist on one platform or one release only. Ask which onboarding step they were on and what they tapped, which gives the steps to reproduce. Ask what they expected and what happened instead, ideally with a screenshot, which gives expected versus actual. Asking "can you try again?" first is the nearest wrong move, because the bug may disappear without telling you anything.',
      },
    ],
    sources: [
      { title: 'Bug Writing Guidelines (Mozilla Bugzilla)', url: 'https://bugzilla.mozilla.org/page.cgi?id=bug-writing.html' },
      { title: 'git-bisect documentation', url: 'https://git-scm.com/docs/git-bisect' },
    ],
  },
};
