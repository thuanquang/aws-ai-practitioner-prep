import type { InterviewLessonSet } from '../lesson-types';

/**
 * Markdown from a raw template, so backslashes in Windows paths and regular expressions are kept
 * exactly as written. Write \` for a literal backtick and \${ for a literal dollar-brace.
 * Interpolation is not accepted.
 */
const md = (strings: TemplateStringsArray): string =>
  strings.raw.join('').replace(/\\`/g, '`').replace(/\\\$\{/g, '${');

export const systemsDomainLessons: InterviewLessonSet = {
  'systems-memory': {
    minutes: 30,
    problem: md`OPSWAT's SDK is a library that runs inside another company's program, such as a VPN client. During a test you run a small C++ helper on Linux that calls \`fork()\` to start a second copy of itself. Both copies print the address of the same global variable and get the same number. The child sets the variable to 42, but the parent still prints 7. An agent reading the log says "the write was lost in a race". To judge that claim, you need to know what a process owns, how an address becomes real memory, and how a program asks the operating system for help.`,
    sections: [
      {
        title: 'What a process and a thread own',
        body: md`A **process** is a running instance of a program. The operating system (OS) gives each process:

- a private **virtual address space**, the range of addresses its pointers can hold;
- **handles** (Windows) or **file descriptors** (Linux and macOS), small numbers that stand for open files, registry keys, network connections and other OS objects;
- a security identity, the user account it runs as, which decides what it may open;
- one or more threads.

A **thread** is one sequence of instructions that the OS schedules onto a CPU core. Each thread has its own stack and saved CPU registers, and all threads in a process share its address space and handles. Two threads can therefore race on the same global variable. Two processes cannot, unless they deliberately set up shared memory.

The SDK's code runs inside the integrator's process. If it reads through a bad pointer, the OS usually ends that whole process, and the customer's VPN client disappears with it.`,
      },
      {
        title: 'Virtual addresses, pages and page tables',
        body: md`The number stored in a C++ pointer is a **virtual address**. The RAM chips are addressed by **physical addresses**. The CPU translates every memory access from one to the other.

Memory is managed in fixed-size blocks. A **page** is a block of virtual addresses, usually 4 KiB on x86-64 Windows and Linux (Apple silicon Macs use 16 KiB). A **frame** is a page-sized block of physical RAM. The **kernel**, the core of the OS that manages memory, processes and devices, keeps a **page table** for each process. Each entry maps one virtual page to one frame and records permission bits such as present, writable and executable. A part of the CPU called the **MMU** (memory management unit) reads these tables on every access and caches recent translations.

Process A and process B can both use virtual address \`0x1000\`. A's page table maps it to one frame, and B's page table maps it to a different frame. Same number, different RAM. This is how one process is kept out of another's memory.

When the MMU finds no valid entry, or an access breaks a permission bit, the CPU raises a **page fault** and runs kernel code. The kernel then does one of two things:

1. It fixes the mapping and retries the instruction, for example by giving a zero-filled frame to a page touched for the first time, or by making a private copy of a shared page.
2. It refuses. Windows raises an access violation (exception code \`0xC0000005\`). Linux and macOS send the signal \`SIGSEGV\`, a segmentation fault.

Windows exposes this through its memory API. \`VirtualAlloc\` with \`MEM_RESERVE\` only claims virtual addresses. \`MEM_COMMIT\` promises backing storage, but a frame is normally assigned only when a page is first touched. Your AnyPS5 PRs touched the same machinery through code the agent wrote: #10070 describes \`VirtualAlloc2\` placeholders, and #10655 hashes \`MEM_WRITE_WATCH\` memory. Both are requests for the kernel to edit page tables.

So one process has several memory numbers:

| Counter | What it counts |
|---|---|
| Virtual size | All reserved address ranges, used or not |
| Private bytes (commit) | Committed memory that only this process can use |
| Working set (Linux: RSS, resident set size) | Pages of this process currently held in physical RAM |`,
      },
      {
        title: 'System calls: from user mode to kernel mode',
        body: md`The CPU runs code at two privilege levels. **User mode** is where applications, and the SDK, run. User-mode code cannot touch page tables, devices or another process's memory. **Kernel mode** is where the kernel runs, with full access to the machine.

A **system call** is the controlled way across. The program puts a call number and its arguments in CPU registers and executes a special instruction (\`syscall\` on x86-64). The CPU switches to kernel mode and jumps to one fixed kernel entry point. The kernel checks the arguments and the caller's rights, does the work, and returns to user mode with a result or an error code.

You rarely do this by hand. On Windows you call documented functions such as \`ReadFile\` or \`RegQueryValueExW\`, and \`ntdll.dll\` makes the system call for you; the call numbers are undocumented and change between Windows builds. On Linux, the C library wraps calls such as \`openat\` and \`read\`.

For an endpoint SDK this has two consequences. Every registry read, file open or service query costs at least one system call, which is far slower than an ordinary function call, so reopening the same key inside a loop wastes time. And the kernel is where permission checks happen, so "access denied" is decided at this boundary.`,
      },
    ],
    example: {
      title: 'A forked child changes a variable',
      steps: [
        md`Input: this program, built and run on Linux (or WSL, the Windows Subsystem for Linux).

\`\`\`cpp
#include <cstdio>
#include <sys/wait.h>
#include <unistd.h>

int value = 7;

int main() {
    pid_t pid = fork();                  // system call: the kernel creates a child process
    if (pid == 0) {                      // fork returns 0 in the child
        value = 42;
        std::printf("child  %p = %d\n", static_cast<void*>(&value), value);
        return 0;
    }
    waitpid(pid, nullptr, 0);            // the parent blocks until the child has exited
    std::printf("parent %p = %d\n", static_cast<void*>(&value), value);
}
\`\`\``,
        md`\`fork()\` gives the child a copy of the parent's page table. The kernel does not copy the RAM yet. Both tables point at the same frames, now marked read-only. This is called **copy-on-write**.`,
        md`The child writes 42. The page is read-only, so the CPU raises a page fault. The kernel copies that one page into a new frame, points the child's page table at the copy with write permission, and retries the write.`,
        md`The parent waits for the child to exit, so the order of the two prints is fixed. Typical output (the address changes from run to run):

\`\`\`text
child  0x55d4c6a2b010 = 42
parent 0x55d4c6a2b010 = 7
\`\`\``,
      ],
      result: md`Both processes use the same virtual address, but their page tables now map it to different frames, so the parent still sees 7. The agent's race diagnosis is wrong. \`waitpid\` orders the prints, and the two processes share nothing. A close alternative shows the difference: replace \`fork()\` with a \`std::thread\` that sets \`value = 42\`, then \`join()\` it. The main thread now prints 42, because threads share one address space and one page table.`,
    },
    agentMistake: md`**The wrong memory counter.** An agent reports "memory down 80%" measured with virtual size, or calls a large \`MEM_RESERVE\` a regression although nothing was committed. Ask which counter the number came from and whether the workload was the same before and after.

**Pointers that leave the process.** An agent sends a pointer to a helper process through a pipe, a file or a command-line argument, and dereferences it on the other side. That address means something only inside the process that created it.`,
    verify: md`- Linux: \`grep -E 'VmSize|VmRSS' /proc/<pid>/status\` shows virtual size and resident memory, and \`strace -f -e trace=openat,read ./helper\` prints each of those system calls with its result, including \`EACCES\` when access is refused.
- Windows: \`Get-Process <name> | Select-Object VirtualMemorySize64, PrivateMemorySize64, WorkingSet64\` gives the three counters from the table. Sysinternals VMMap (one of Microsoft's free diagnostic tools) shows reserved, committed and private ranges.
- Measure memory in a test with a fixed workload, before and after. Your #11152 PR did this: private memory per GiB mapped went from 30.9 MiB to 13.4 MiB.`,
    misconception: {
      claim: 'Two processes that print the same pointer value are looking at the same memory.',
      correction: md`A pointer value is a virtual address, and each process has its own page table. The same address in two processes normally maps to two different frames. Memory is shared only when the OS is asked to map the same frames into both processes, for example with shared memory, a file mapped by both, or the read-only code pages of a DLL (dynamic-link library, Windows' shared library format) that both have loaded. Even then, each process may see the shared frames at a different address.`,
    },
    recap: [
      'A process owns an address space, handles and a security identity. Its threads share all three, so threads can race on a variable and separate processes cannot.',
      'The kernel keeps a page table per process. The MMU uses it to turn each virtual page into a physical frame, and a page fault lets the kernel fix or refuse an access.',
      'A system call is the only way from user mode into the kernel, and the kernel checks permissions there.',
      'Before believing a memory claim, ask which counter it uses: virtual size, private bytes or working set.',
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Two threads in one process, and two processes created with \`fork()\`, each write to a global variable at the same virtual address. In which case can one overwrite the other's value?`,
        answer: md`Only the two threads. Threads share one address space, so the same address is the same frame and their writes collide. After \`fork()\`, the first write makes the kernel copy that page for the writing process (copy-on-write), so each process changes its own frame. The tempting wrong answer is "both, because the address is the same". An address only has meaning inside one process's page table.`,
      },
      {
        kind: 'scenario',
        question: md`You change the SDK to reserve a 1 GiB address range at startup with \`MEM_RESERVE\`, and to commit small pieces as needed. A benchmark bot flags the PR as a memory regression because virtual size rose by 1 GiB. What do you check before accepting or rejecting that verdict?`,
        answer: md`Compare private bytes and working set under the same workload, before and after. Reserving only claims addresses. It commits nothing and uses no RAM, so virtual size is the wrong counter for this decision. If private bytes and working set are flat or lower, the change is fine. Looking at working set alone is the nearest mistake: the OS can trim a working set at any time, so it can hide committed memory that will come back.`,
      },
      {
        kind: 'transfer',
        question: md`A teammate wants an SDK check to read an antivirus's "protection on" flag straight from the antivirus process's memory, at an address they found in a debugger. Why will this fail, and what kind of source should the check use instead?`,
        answer: md`The address belongs to the antivirus process's address space; in the SDK's process the same number maps to something else or to nothing. Reading another process's memory needs a system call such as \`ReadProcessMemory\`, and the kernel checks rights first. Many antimalware services run as protected processes that even administrators cannot open for reading. The address also moves between runs, because the OS loads code at random addresses (address space layout randomization, ASLR), and between product versions. Use a source the OS or the product publishes, such as the service state or Windows Security Center. Retrying with admin rights is the nearest wrong idea: process protection still blocks it.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: User mode and kernel mode', url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/user-mode-and-kernel-mode' },
      { title: 'Microsoft Learn: Virtual address space', url: 'https://learn.microsoft.com/en-us/windows/win32/memory/virtual-address-space' },
      { title: 'fork(2), Linux manual page', url: 'https://man7.org/linux/man-pages/man2/fork.2.html' },
    ],
  },

  'systems-windows': {
    minutes: 35,
    problem: md`A NAC (network access control) product decides whether a device may join a company network. Before it lets a laptop in, it runs a **posture check**, a check of the device's security state. On a Windows laptop the check must answer three questions: is an antivirus installed, is it running, and are its signatures up to date? (Signatures, also called definitions, are the data files an antivirus uses to recognize malware.) A coding agent drafts code that looks for a product folder under \`C:\Program Files\` and returns "compliant" if the folder exists. Folders often survive an uninstall, and a folder says nothing about whether protection is on. You need to know where Windows keeps each fact and who may read it.`,
    sections: [
      {
        title: 'The registry: configuration and install records',
        body: md`The **registry** is a hierarchical database where Windows and applications store configuration. A **key** works like a folder. A **value** is named data inside a key, with a type such as \`REG_SZ\` (text) or \`REG_DWORD\` (a 32-bit number). Two root keys matter most: \`HKEY_LOCAL_MACHINE\` (\`HKLM\`) holds machine-wide settings, and \`HKEY_CURRENT_USER\` (\`HKCU\`) holds settings for the current user.

A **hive** is a part of the registry stored in its own file: \`HKLM\SOFTWARE\` lives in \`C:\Windows\System32\config\SOFTWARE\`, and each user's \`HKCU\` comes from \`NTUSER.DAT\` in their profile folder. Code running as a service therefore sees the service account's \`HKCU\`, not the signed-in person's.

Most installers write an **uninstall entry**, the data Control Panel's Programs and Features list shows. There are three common places to look:

\`\`\`powershell
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue |
  Where-Object DisplayName |
  Select-Object DisplayName, DisplayVersion, Publisher
\`\`\`

The second path exists because of **registry redirection**. On 64-bit Windows, a 32-bit program that opens \`HKLM\SOFTWARE\` is silently sent to \`HKLM\SOFTWARE\WOW6432Node\`. C++ code chooses a view on purpose by passing \`KEY_WOW64_64KEY\` or \`KEY_WOW64_32KEY\` to \`RegOpenKeyExW\`, and \`reg.exe\` has the switches \`/reg:64\` and \`/reg:32\`. The third path covers programs installed for one user only.`,
      },
      {
        title: 'Services: is it running?',
        body: md`A **service** is a program that Windows runs in the background, often from boot and without anyone signed in. The **Service Control Manager** (SCM) starts, stops and tracks services. Each service has a short name (Microsoft Defender Antivirus uses \`WinDefend\`), a current state such as \`RUNNING\` or \`STOPPED\`, and a start type such as automatic, manual or disabled. Its configuration is stored under \`HKLM\SYSTEM\CurrentControlSet\Services\<name>\`.

\`\`\`powershell
sc.exe query WinDefend      # current state
sc.exe qc WinDefend         # configuration, including the start type
Get-Service WinDefend | Select-Object Status, StartType
\`\`\`

Type \`sc.exe\`, not \`sc\`. In Windows PowerShell 5.1, \`sc\` is an alias for \`Set-Content\`, a command that writes files.

In C++ the same question goes through the SCM API: \`OpenSCManagerW\`, \`OpenServiceW\` with \`SERVICE_QUERY_STATUS\` access, then \`QueryServiceStatusEx\`, comparing \`dwCurrentState\` with \`SERVICE_RUNNING\`. A running service proves only that the process is alive. Real-time protection can still be switched off inside it.`,
      },
      {
        title: 'WMI and Security Center: what Windows knows about security products',
        body: md`**WMI** (Windows Management Instrumentation) is Windows' built-in system for querying management data. Data is grouped into **namespaces**, which work like folders. Each namespace holds **classes**, which work like table definitions, and a provider fills in **instances**, the rows, when you ask. WMI implements a standard called CIM (Common Information Model), which is why the PowerShell command is \`Get-CimInstance\`. Avoid the class \`Win32_Product\` for listing software: Microsoft documents that querying it is slow and makes Windows Installer run a consistency check on every installed package, and it only covers MSI (Windows Installer package) installs.

**Windows Security Center** is the component behind the Windows Security app. Antivirus and firewall products register with it. On client editions such as Windows 10 and 11 (Windows Server does not have it), it exposes registered products in the namespace \`root\SecurityCenter2\`, with the classes \`AntiVirusProduct\`, \`AntiSpywareProduct\` and \`FirewallProduct\`.

\`\`\`powershell
Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct |
  Select-Object displayName, productState, timestamp
\`\`\`

\`productState\` is a number whose bits encode whether the product is on and whether its signatures are current. Microsoft does not document that bit layout for this class, so the decoding tables found online are reverse-engineered. For C++ code, Microsoft documents a Security Center API (the \`IWSCProductList\` and \`IWscProduct\` interfaces) that reports product state and signature status as named values.

For Microsoft Defender itself, the Defender PowerShell module gives direct fields:

\`\`\`powershell
Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled,
  AntivirusSignatureLastUpdated, AntivirusSignatureAge
\`\`\`

\`AMRunningMode\` matters. When another antivirus is active, Defender usually steps back into passive mode or turns off, so "Defender is off" does not mean "no protection". Third-party products keep their signature dates in their own files and keys. Knowing those locations, product by product and version by version, is the work an SDK such as OESIS, which OPSWAT says supports thousands of applications, does for its integrators.`,
      },
      {
        title: 'Privileges: who may read what',
        body: md`When you sign in, Windows builds an **access token**, a record of your user account, your groups and your privileges. Every process you start carries a copy, and the kernel compares it with an object's permissions each time the process opens something.

**UAC** (User Account Control) means that even an administrator's programs start with a filtered token that has the admin rights removed. "Run as administrator" shows a consent prompt and starts the program with the full token. A program with the full token is called **elevated**. Check which one you have:

\`\`\`powershell
whoami /groups | findstr Mandatory    # "High Mandatory Level" = elevated, "Medium" = not
\`\`\`

As a rough guide, reading most of \`HKLM\` and querying a service's state work without elevation. Writing to \`HKLM\`, starting or stopping services, and some security queries need it; \`manage-bde -status\`, which reports BitLocker disk encryption, is one example. The exact answer depends on each object's permissions, so test it. The SDK runs with whatever token the integrator's process has, so each check must work, or fail clearly, in both cases.`,
      },
    ],
    example: {
      title: 'Installed, running and up to date: Microsoft Defender',
      steps: [
        md`Installed: \`Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct\` returns one instance whose \`displayName\` is "Windows Defender", the older name Security Center still reports for Microsoft Defender Antivirus. Security Center knows about the product. On Windows Server this namespace does not exist, so the code must fall back to product-specific checks and say that it did.`,
        md`Running: \`sc.exe query WinDefend\` shows \`STATE : 4 RUNNING\`, and \`Get-MpComputerStatus\` shows \`AMRunningMode : Normal\` and \`RealTimeProtectionEnabled : True\`. The service is alive and protection is on.`,
        md`Up to date: \`AntivirusSignatureLastUpdated\` is ten days ago and \`AntivirusSignatureAge\` is 10. The policy allows at most 7 days, the same rule the testing lessons used, so this fact fails.`,
        md`Decision: installed yes, running yes, up to date no. The device is not compliant. **Remediation**, the automatic fix step, runs \`Update-MpSignature\` and then repeats all three checks.`,
      ],
      result: md`After the update, \`AntivirusSignatureAge\` is 0 and the device passes. A close alternative fails here: checking only \`Get-Service WinDefend\` reports \`Running\` and would let the device in with ten-day-old signatures. The folder check from the problem fails differently, because a folder left behind after an uninstall still says "installed".`,
    },
    agentMistake: md`Watch for these in an agent's Windows code or scripts:

- \`sc query WinDefend\` inside a PowerShell script. In Windows PowerShell 5.1 this runs \`Set-Content\`, creates a file named \`query\` containing the text \`WinDefend\`, and reports no error.
- Reading only one uninstall path. A 32-bit test tool is redirected to \`WOW6432Node\` and misses 64-bit products, or the code skips \`HKCU\` and misses per-user installs.
- Querying \`Win32_Product\` to list software.
- Decoding \`productState\` with a table from a blog post as if Microsoft had documented it.
- \`catch (...) { return false; }\` around a query, which turns "access denied" or "namespace missing" into "no antivirus". The result needs a third value, unknown, with a reason.`,
    verify: md`- Keep virtual machine (VM) snapshots, saved machine states you can restore, for each case: product on, real-time protection off, signatures stale, uninstalled with leftover folders, and two antivirus products at once. Compare the detection with the Windows Security app.
- Run every check elevated and not elevated, confirmed with \`whoami /groups | findstr Mandatory\`.
- Add a Windows Server image, where \`root\SecurityCenter2\` is missing, and expect "source unavailable" rather than "no antivirus".
- Compare registry reads with \`reg query <key> /reg:64\` and \`/reg:32\`.`,
    misconception: {
      claim: 'If the antivirus service is running, the device is protected.',
      correction: md`A running service shows only that the process is alive. Real-time protection can be off, signatures can be weeks old, and a license can have expired, all while the service runs. Installed, running and up to date are three separate facts from different sources, and a posture check needs each one.`,
    },
    recap: [
      md`Uninstall entries live in three registry places, and a 32-bit process sees a redirected view unless it asks for the 64-bit one.`,
      md`The SCM reports whether a service runs. Security Center (through WMI, on client Windows) and product sources such as \`Get-MpComputerStatus\` report whether protection is on and current.`,
      md`The SDK inherits the integrator's token, so test each check elevated and not elevated, and report unknown separately from no.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`A 32-bit test tool on 64-bit Windows reads \`HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\` and misses a product that Control Panel shows. What is the most likely cause?`,
        answer: md`Registry redirection. The 32-bit tool was sent to \`HKLM\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\` and saw only 32-bit installs. Open the key with \`KEY_WOW64_64KEY\` (or use \`reg query ... /reg:64\`) and read both views. Permissions are the nearest wrong guess. Standard users can normally read these keys, and a permission problem would produce an error, not a shorter list.`,
      },
      {
        kind: 'scenario',
        question: md`Your antivirus detection uses \`root\SecurityCenter2\` and passes on every Windows 11 test VM. A customer reports that it finds nothing on Windows Server 2022. What happened, and what should the code and the test matrix do?`,
        answer: md`Security Center's WMI namespace exists only on client editions, so on Windows Server the query fails or returns nothing. The code should treat a missing namespace as "this source is unavailable", fall back to product-specific checks (for Defender, \`Get-MpComputerStatus\` and the \`WinDefend\` service), and never report "no antivirus" from a missing source. Add Server images to the test matrix. Repairing WMI is the nearest wrong idea, because nothing is broken: the namespace was never there.`,
      },
      {
        kind: 'transfer',
        question: md`You need a check that reports whether BitLocker protects drive C:. Your test passes in CI (continuous integration, the system that builds and tests every change), where the runner is elevated. What must you add before you trust it?`,
        answer: md`Run the same check from a process that is not elevated. \`manage-bde -status\` and similar BitLocker queries need elevation, so inside a customer's standard-user app the call fails with access denied. The check must then return unknown with that reason; reporting "not encrypted" would be false. The test suite should run once elevated and once not. Requiring the whole app to run elevated is the nearest wrong fix. The SDK cannot choose the integrator's privileges, and elevating everything means any bug runs with full rights.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Get-MpComputerStatus', url: 'https://learn.microsoft.com/en-us/powershell/module/defender/get-mpcomputerstatus' },
      { title: 'Microsoft Learn: Registry redirector', url: 'https://learn.microsoft.com/en-us/windows/win32/winprog64/registry-redirector' },
      { title: 'Microsoft Learn: sc.exe query', url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query' },
    ],
  },

  'systems-unix': {
    minutes: 30,
    problem: md`The same posture check (the check of a device's security state before it may join a network) now has to run on a MacBook and an Ubuntu laptop. Neither has a registry or a Service Control Manager. An agent ports the Windows code and decides whether ClamAV, an open-source antivirus, is running with \`ps aux | grep clamd\`. That pipeline also matches the \`grep clamd\` process itself, so the check says "running" even when the ClamAV daemon is stopped.`,
    sections: [
      {
        title: 'macOS: launchd and property lists',
        body: md`On macOS, **launchd** is the first process the system starts (process ID 1). It starts and supervises background jobs. A **daemon** is a job that runs system-wide, usually as root (the all-powerful administrator account), whether or not anyone is signed in. A launchd **agent** runs inside one user's login session, as that user. This kind of agent has nothing to do with AI agents.

Each job is described by a **property list** (plist), Apple's file format for structured key-value data, stored as XML or in a binary form. launchd reads job plists from these folders:

| Folder | Holds |
|---|---|
| \`/System/Library/LaunchDaemons\` | Apple's own daemons |
| \`/Library/LaunchDaemons\` | Third-party daemons, such as a security product's |
| \`/Library/LaunchAgents\` and \`~/Library/LaunchAgents\` | Agents for every user, or for one user |

\`\`\`xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>            <string>com.example.scanner</string>
  <key>ProgramArguments</key> <array><string>/Library/Example/scannerd</string></array>
  <key>RunAtLoad</key>        <true/>
  <key>KeepAlive</key>        <true/>
</dict>
</plist>
\`\`\`

\`Label\` is the job's unique name. \`KeepAlive\` asks launchd to restart the program if it exits.

\`\`\`bash
plutil -p /Library/LaunchDaemons/com.example.scanner.plist   # print a plist readably
launchctl list | grep com.example.scanner                     # columns: PID, last exit status, label
sudo launchctl print system/com.example.scanner               # details; look for "state = running"
\`\`\`

In \`launchctl list\`, a PID of \`-\` means the job is loaded but no process is running.

Most installed apps are **app bundles**, folders ending in \`.app\` under \`/Applications\` or \`~/Applications\`. Each has \`Contents/Info.plist\` with keys such as \`CFBundleIdentifier\` and \`CFBundleShortVersionString\`. Software installed from \`.pkg\` installers also leaves receipts, listed by \`pkgutil --pkgs\`. Built-in security settings have their own tools: \`fdesetup status\` reports FileVault disk encryption, and \`/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate\` reports the application firewall.`,
      },
      {
        title: 'Linux: systemd and package managers',
        body: md`Most mainstream Linux distributions, including Ubuntu, Debian, Fedora and Red Hat Enterprise Linux (RHEL), run **systemd** as process ID 1. systemd starts and supervises services described by **unit** files. A service unit such as \`clamav-daemon.service\` says which program to run and when. Packages install units into \`/usr/lib/systemd/system\` (on some distributions \`/lib/systemd/system\`), and administrators override them in \`/etc/systemd/system\`.

\`\`\`bash
systemctl is-active clamav-daemon      # prints "active" and exits 0 only when it is running
systemctl is-enabled clamav-daemon     # will it start at boot?
systemctl show -p ActiveState,SubState clamav-daemon   # stable key=value output for scripts
journalctl -u clamav-daemon --since today              # this service's log
\`\`\`

\`systemctl status\` is written for humans and its layout can change. Scripts should use \`is-active\` or \`show\`, whose output is meant to be parsed.

A **package manager** installs software from online repositories and records what is installed in a local database. Debian and Ubuntu use \`dpkg\` underneath \`apt\`. Fedora and RHEL use \`rpm\` underneath \`dnf\`.

\`\`\`bash
dpkg-query -W -f='\${Status} \${Version}\n' clamav     # Debian, Ubuntu
rpm -q clamav                                         # Fedora, RHEL
\`\`\`

The database only knows what the package manager installed. Software from Snap or Flatpak (app formats that bundle their own dependencies), or a vendor's compressed archive unpacked into \`/opt\`, is invisible to \`dpkg\` and \`rpm\`. Disk encryption on Linux is usually LUKS (Linux Unified Key Setup), and \`lsblk -f\` shows encrypted partitions with the type \`crypto_LUKS\`. Firewall status depends on the tool in use: \`sudo ufw status\`, \`sudo firewall-cmd --state\` or \`sudo nft list ruleset\`.`,
      },
      {
        title: 'One question, three operating systems',
        body: md`| Question | Windows | macOS | Linux |
|---|---|---|---|
| Who runs background programs? | Service Control Manager | launchd | systemd (most distributions) |
| Where is a job defined? | \`HKLM\SYSTEM\CurrentControlSet\Services\` | plist in \`/Library/LaunchDaemons\` | unit file in \`/etc/systemd/system\` or \`/usr/lib/systemd/system\` |
| Is it running? | \`sc.exe query <name>\` | \`launchctl print system/<label>\` | \`systemctl is-active <unit>\` |
| What is installed? | Uninstall registry entries | App bundles and \`pkgutil --pkgs\` | \`dpkg-query\` or \`rpm -q\` |
| Disk encryption | BitLocker | FileVault (\`fdesetup status\`) | LUKS (\`lsblk -f\`) |

In a cross-platform C++ SDK, this table becomes one interface with three implementations, for example \`ServiceState QueryService(const std::string& name)\`, with a Windows, a macOS and a Linux version chosen at build time. The interface needs four results: running, stopped, not found, and unknown with a reason such as permission denied or no service manager. Each implementation needs tests on its own platform, because tests on the other two cannot prove it works.`,
      },
    ],
    example: {
      title: 'Checking ClamAV on Ubuntu',
      steps: [
        md`Installed? \`dpkg-query -W -f='\${Status} \${Version}\n' clamav-daemon\` prints \`install ok installed\` followed by a version. The package is present.`,
        md`Running? \`systemctl is-active clamav-daemon\` prints \`inactive\` and exits with a non-zero code. The daemon is stopped.`,
        md`Up to date? \`clamscan --version\` prints a line such as \`ClamAV 1.0.7/27450/Tue Nov  3 08:20:01 2026\`. The middle number is the signature database version and the date is when that database was built. Checked on November 4, the signatures are one day old.`,
        md`Decision: installed and current, but not running. The device fails a rule that requires active protection.`,
      ],
      result: md`The check reports "stopped", and remediation (the automatic fix step) runs \`sudo systemctl start clamav-daemon\` and checks again. The agent's \`ps aux | grep clamd\` is the close alternative that fails: it matched its own \`grep\` process and said "running". If you must look at processes, \`pgrep -x clamd\` matches the exact process name and never reports itself. Asking systemd is still better, because systemd also knows when a start failed.`,
    },
    agentMistake: md`- \`ps aux | grep name\` as a running check. It matches the \`grep\` process, and partial names match other programs.
- Treating every label in \`launchctl list\` as running, ignoring a \`-\` in the PID column.
- Parsing \`systemctl status\` text, which changes between versions, instead of \`systemctl is-active\` or \`systemctl show\`.
- \`apt list --installed\` in a script. apt itself warns that it has no stable command-line interface for scripts; \`dpkg-query\` does.
- Looking only in \`/Applications\`, or only in \`dpkg\`, and reporting "not installed" when the software came from somewhere else.
- Assuming systemd exists. Minimal containers often have no service manager at all, and some distributions use a different one.`,
    verify: md`- On each OS image, stop the service and confirm the check changes to stopped, then start it and confirm it changes back. On Linux use \`sudo systemctl stop clamav-daemon\` and \`start\`. On macOS use \`sudo launchctl bootout system/<label>\` and \`sudo launchctl bootstrap system /Library/LaunchDaemons/<file>.plist\`.
- Run the same checks on a Debian-family image and an RPM-family image.
- Compare the code's answer with the system's own tools: \`systemctl show\`, \`launchctl print\`, \`dpkg-query\` and \`pkgutil --pkgs\`.`,
    misconception: {
      claim: 'Linux and macOS are both Unix-like, so the same commands work on both.',
      correction: md`They share the basics: \`ls\`, \`ps\`, permission bits and the idea of a daemon. Service management (launchd against systemd), software installs (bundles and receipts against \`dpkg\` and \`rpm\`) and security tools (FileVault against LUKS) differ, and Linux also varies between distributions. Each platform needs its own implementation and its own tests.`,
    },
    recap: [
      md`macOS: launchd runs daemons and agents described by plists. \`launchctl print\`, or a PID in \`launchctl list\`, tells you whether a job is running.`,
      md`Linux: systemd runs units. \`systemctl is-active\` and \`systemctl show\` are the script-friendly checks, and \`dpkg-query\` or \`rpm -q\` read the package database.`,
      'A cross-platform check needs one interface, one implementation per OS, a result for unknown, and tests on every OS.',
    ],
    checks: [
      {
        kind: 'quick',
        question: md`\`launchctl list\` prints \`-   0   com.example.scanner\`. Is the scanner running?`,
        answer: md`No. The first column is the PID, and \`-\` means launchd has the job loaded but no process is running. The \`0\` is the last exit status, so the program last exited cleanly. Reading "listed" as "running" is the nearest mistake.`,
      },
      {
        kind: 'scenario',
        question: md`Your Linux antivirus check uses \`dpkg-query\` and works on every Ubuntu VM. A customer on Fedora reports "antivirus not installed", but it is installed. Why, and what should the check do?`,
        answer: md`Fedora uses \`rpm\`, so \`dpkg-query\` is missing there or has an empty database. The check should find out which package manager the system uses (or try both), and if no known source can answer, return unknown instead of "not installed". Then add a Fedora or RHEL image to the test matrix. Assuming the package is broken is the nearest wrong guess; the check asked the wrong database.`,
      },
      {
        kind: 'transfer',
        question: md`Design \`IsServiceRunning(name)\` for an SDK that ships on Windows, macOS and Linux. What does each implementation ask, and what result besides yes and no must it be able to return?`,
        answer: md`Windows asks the Service Control Manager (\`QueryServiceStatusEx\`). macOS asks launchd about the job, the information \`launchctl print\` shows. Linux asks systemd, the information \`systemctl is-active\` or \`systemctl show\` reports. Each must also return unknown, with a reason such as permission denied, no service manager or a timeout, so the policy engine (the server that decides access) can decide what unknown means. Scanning the process list on every OS is the nearest wrong design: names match partially, a process can exist while the service manager records a failure, and a process name is easy to fake.`,
      },
    ],
    sources: [
      { title: 'Apple Developer: Creating Launch Daemons and Agents', url: 'https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html' },
      { title: 'systemctl(1), Linux manual page', url: 'https://man7.org/linux/man-pages/man1/systemctl.1.html' },
      { title: 'dpkg-query(1), Linux manual page', url: 'https://man7.org/linux/man-pages/man1/dpkg-query.1.html' },
    ],
  },

  'systems-permissions': {
    minutes: 30,
    problem: md`Your team's test for "is the system disk encrypted?" passes on every CI (continuous integration) machine. A customer's VPN client, running as a normal user, reports "not encrypted" on a laptop that is encrypted, and the laptop is blocked from the network. The CI runner ran as administrator. On the customer's laptop the operating system refused the SDK's query, and the code turned "access denied" into "no".`,
    sections: [
      {
        title: 'Unix permission bits',
        body: md`A **file system** is the part of the OS that stores files and folders on disk and records who owns each one and who may use it. Common examples are NTFS on Windows, APFS on macOS and ext4 on many Linux systems.

On Linux and macOS every file has an owner (a user), a group, and nine **permission bits**: read, write and execute, for the owner, for the group, and for everyone else.

\`\`\`bash
$ ls -l /var/lib/example-av/status.json
-rw-r----- 1 root exampleav 512 Nov  4 09:12 /var/lib/example-av/status.json
\`\`\`

Skip the first character (\`-\` means a regular file) and read the rest in groups of three. \`rw-\`: the owner \`root\` may read and write. \`r--\`: members of group \`exampleav\` may read. \`---\`: everyone else may do nothing. In numbers, read is 4, write is 2 and execute is 1, so this file has mode \`640\`. You set it with \`chmod 640\` and the owner with \`chown root:exampleav\`. \`id\` shows your own user and groups.

For a directory, read lets you list names, write lets you create and delete entries, and execute lets you pass through it. To open \`/a/b/file\` you need execute on \`/a\` and \`/a/b\`, and read on \`file\`.

**root** is the user with ID 0, and the kernel lets root skip most file permission checks. A few protections still apply to root, such as the Linux security modules SELinux and AppArmor, and on macOS the privacy controls that block some folders until the user grants an app Full Disk Access. When a permission check fails, the system call returns the error \`EACCES\`, printed as "Permission denied".`,
      },
      {
        title: 'Windows access control lists',
        body: md`On Windows, files, folders, registry keys, services and processes are **securable objects**. Each has a **security descriptor** containing an owner and a **DACL** (discretionary access control list). An **ACL** is an ordered list of **ACEs** (access control entries). Each ACE names a user or group by its **SID** (security identifier, a unique ID; \`S-1-5-32-544\` is the built-in Administrators group), says allow or deny, and lists rights such as read, write or full control.

When a process opens an object and asks for certain rights, the kernel compares the SIDs in the process's access token with the ACEs. In the standard order, explicit deny entries come first, so an explicit deny for a right beats any allow for it. If no entry grants every requested right, the open fails with \`ERROR_ACCESS_DENIED\` (error 5). New files usually inherit entries from their parent folder.

\`\`\`powershell
icacls "C:\ProgramData\ExampleVendor"
\`\`\`

\`\`\`text
C:\ProgramData\ExampleVendor NT AUTHORITY\SYSTEM:(OI)(CI)(F)
                             BUILTIN\Administrators:(OI)(CI)(F)
                             BUILTIN\Users:(OI)(CI)(RX)
\`\`\`

\`F\` is full control and \`RX\` is read and execute. \`(OI)(CI)\` means files and subfolders inherit the entry. Standard users can read here but cannot write. \`Get-Acl\` shows the same information as a PowerShell object, and it works on registry keys too, which have ACLs of their own.`,
      },
      {
        title: 'Why admin or root matters for an SDK',
        body: md`The SDK is a library, so it runs with the identity of whatever process loads it. A VPN client's window may run as the signed-in standard user, while its background service runs as \`LocalSystem\` (Windows' most privileged built-in account) or as root. The same check can get different answers in each.

Three rules follow.

1. **Return three values.** A check answers yes, no or unknown, and unknown carries a reason such as access denied. Never fold access denied into no.
2. **Ask for the least privilege that works.** Document which checks need elevation, so the integrator can run those in its privileged service and the rest anywhere.
3. **Protect privileged code from normal users.** If a SYSTEM or root process loads a DLL, a script or a config file from a folder that normal users can write to, a normal user can plant a file there and have it run with full rights. This is **privilege escalation**. Check the ACLs and permission bits on every folder the product installs into or reads from.

\`\`\`cpp
enum class Check { Yes, No, Unknown };

Check ConfigPresent(const wchar_t* path, DWORD* error) {
    HANDLE h = CreateFileW(path, GENERIC_READ, FILE_SHARE_READ, nullptr,
                           OPEN_EXISTING, FILE_ATTRIBUTE_NORMAL, nullptr);
    if (h != INVALID_HANDLE_VALUE) { CloseHandle(h); return Check::Yes; }
    *error = GetLastError();
    if (*error == ERROR_FILE_NOT_FOUND || *error == ERROR_PATH_NOT_FOUND) return Check::No;
    return Check::Unknown;   // ERROR_ACCESS_DENIED, sharing violations, anything unexpected
}
\`\`\``,
      },
    ],
    example: {
      title: 'The encryption check that only passed as admin',
      steps: [
        md`CI runs the test suite on an elevated runner. \`manage-bde -status C:\` reports \`Protection Status: Protection On\`, and the test passes.`,
        md`On the customer's laptop the VPN client's window runs as a standard user. The same query fails with access denied. The agent-written code wrapped it in \`catch (...) { return false; }\`, so the posture report (the summary of the device's security state) said "not encrypted", and the policy engine (the server that decides access) blocked the laptop.`,
        md`Fix: return \`Unknown\` with the reason "access denied". The VPN vendor moves this one check into its background service, which runs as \`LocalSystem\`. CI now runs the suite twice, once elevated and once as a standard user.`,
      ],
      result: md`In the standard-user run the check reports unknown with its reason, and through the service it reports encrypted, so the laptop connects. The close alternative was to make the whole VPN client run elevated. The test would pass, but every user would see a UAC prompt and any bug in the client would run with full rights, which few integrators accept.`,
    },
    agentMistake: md`Agents tend to make permission errors disappear instead of handling them:

- \`catch (...) { return false; }\` or \`except Exception: return False\` around an OS query.
- "Fixing" a failing test by widening permissions: \`chmod 777\`, or \`icacls <folder> /grant Everyone:F\` in an installer.
- Running the whole test suite with \`sudo\` or as administrator so the errors stop.

Each one hides a real difference between what CI sees and what a customer sees. In review, ask: what does this code return when access is denied, and which user did the test run as?`,
    verify: md`- Run the suite as a standard user and as admin or root. Confirm with \`whoami /groups | findstr Mandatory\` on Windows and \`id -u\` on Linux and macOS (0 means root).
- Add a negative test that removes access on purpose and expects \`Unknown\`. On Linux, \`chmod 000\` on a temporary file only causes a failure when the test does not run as root.
- Inspect install and data folders: \`icacls\` on Windows, and \`find /opt/example-av -perm -0002\` on Linux and macOS, which lists anything every user can write.`,
    misconception: {
      claim: 'If my test passes as administrator, it will pass for the customer.',
      correction: md`Administrators and root skip many permission checks, so an elevated test never reaches the access-denied path. Customers run the SDK inside apps that are often not elevated. A check is tested only when it has run with the same privileges the customer's process will have, including a run where access is refused.`,
    },
    recap: [
      'Unix uses owner, group and other bits, and root skips most checks. Windows uses ACLs of allow and deny entries, checked against the process\'s access token.',
      'The SDK inherits its host process\'s identity, so the same check can be allowed in one process and refused in another.',
      'Return yes, no or unknown with a reason, test as both admin and standard user, and never widen permissions to make a test pass.',
    ],
    checks: [
      {
        kind: 'quick',
        question: md`\`ls -l\` shows \`-rw-r----- 1 root exampleav ... status.json\`. Can a process running as user \`alice\`, who is not in group \`exampleav\`, read it? Can root?`,
        answer: md`Alice cannot. The last three characters, \`---\`, are the permissions for everyone outside the owner and the group. Root can, because the kernel lets root skip ordinary permission checks. The tempting wrong reading is that alice can read because an \`r\` appears in the string, but those \`r\`s belong to the owner and the group.`,
      },
      {
        kind: 'scenario',
        question: md`A test fails with "cannot write log to \`C:\ProgramData\ExampleVendor\logs\`". An agent fixes it by adding \`icacls ... /grant Everyone:F\` to the installer. The product's SYSTEM service also reads files from that folder. What is wrong, and what is a better fix?`,
        answer: md`With full control for Everyone, any user can replace or plant files that a SYSTEM service reads, and so run code with full rights. That is privilege escalation. A better fix writes test logs where the test's user can already write, such as the test's temporary folder, or grants write access only to the one service account that needs it. Granting \`Users:(M)\` instead is the nearest wrong fix, because modify rights still let every user change what the service reads.`,
      },
      {
        kind: 'transfer',
        question: md`On Linux the SDK reads \`/var/lib/example-av/status.json\` to learn the signature age. It works as root and fails with \`EACCES\` as a normal user. What should the function return, and how do you test both paths if your CI runner is root?`,
        answer: md`Return unknown with the reason "permission denied". "Signatures out of date" or "not installed" would both be false answers. For the test, create a temporary file, \`chmod 000\` it, and run that test job as a normal user. As root, \`chmod 000\` changes nothing, because root skips the check, so the test would pass without ever reaching the error path. That root detail is the trap in this question.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Access control lists', url: 'https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists' },
      { title: 'Microsoft Learn: icacls', url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls' },
      { title: 'path_resolution(7), Linux manual page', url: 'https://man7.org/linux/man-pages/man7/path_resolution.7.html' },
    ],
  },

  'systems-network': {
    minutes: 30,
    problem: md`A VPN (virtual private network) client creates an encrypted tunnel from a laptop into a company network. Before it opens the tunnel, it uses the SDK to build a posture report, a summary of the device's security state, and sends it to the vendor's policy server. In your test lab the upload fails with "connection error" on one Ubuntu VM (virtual machine) only. That message could mean four different failures: the name did not resolve, the TCP connection did not open, the TLS check failed, or the server answered with an HTTP error. You need to know the layers well enough to test each one.`,
    sections: [
      {
        title: 'Addresses, ports, TCP and UDP',
        body: md`An **IP address** identifies a machine on a network. A **port**, a number from 0 to 65535, identifies one program on that machine; HTTPS servers usually listen on port 443. A **packet** is one chunk of data sent across the network.

**TCP** (Transmission Control Protocol) sets up a connection before any data moves, then delivers a reliable, ordered stream of bytes. Setup is the **three-way handshake**:

1. The client sends SYN ("I want to connect", with a starting sequence number).
2. The server replies SYN-ACK ("agreed", with its own starting number).
3. The client sends ACK. Both sides now number every byte and resend anything lost.

If the machine is reachable but nothing listens on the port, its OS replies with a reset, and you see "connection refused". If a firewall silently drops the packets, nothing comes back, and you see "timed out". That difference tells you where to look.

**UDP** (User Datagram Protocol) sends independent messages called datagrams, with no handshake, no resending and no ordering. It has less overhead, and the application deals with loss. DNS queries usually use UDP, and so do many VPN tunnels: WireGuard runs over UDP, and IPsec VPNs commonly use UDP ports 500 and 4500.

| | TCP | UDP |
|---|---|---|
| Setup | Three-way handshake | None |
| Delivery | Reliable and ordered | May be lost or reordered |
| Typical use | HTTPS, posture uploads | DNS, many VPN tunnels, voice calls |`,
      },
      {
        title: 'DNS: from a name to an address',
        body: md`**DNS** (Domain Name System) turns a name such as \`policy.example.com\` into an IP address. The device asks a **resolver**, a DNS server it was configured to use, usually over UDP port 53. The resolver answers from its cache or asks other DNS servers. An \`A\` record holds an IPv4 address and an \`AAAA\` record an IPv6 address. Each answer has a TTL (time to live), which says how long it may be cached.

VPNs often change DNS. With **split DNS**, internal names such as \`policy.corp.internal\` resolve only through the company's DNS server, which the laptop can reach only through the tunnel. A posture check that runs before the tunnel exists cannot resolve those names.

\`\`\`powershell
Resolve-DnsName policy.example.com        # Windows PowerShell
\`\`\`

\`\`\`bash
dig +short policy.example.com             # Linux and macOS
\`\`\``,
      },
      {
        title: 'TLS and HTTP: a private, verified conversation',
        body: md`**TLS** (Transport Layer Security) runs on top of TCP and adds three things: encryption, so others on the network cannot read the data; integrity, so changes are detected; and server authentication, so the client knows it reached the real server.

Authentication uses a **certificate**, a signed document that binds a public key to a name such as \`policy.example.com\`. A **certificate authority** (CA) signs it. In the TLS **handshake**, the client sends a hello that includes the server name it wants (SNI, Server Name Indication). The server sends its certificate, and both sides agree on encryption keys; in TLS 1.3 this takes one round trip. The client then checks three things:

1. The certificate chain leads to a root CA in the client's **trust store**, the list of CAs it trusts.
2. The name in the certificate matches the name the client asked for.
3. The certificate has not expired.

Any failure stops the connection before data is sent. Some products also use **mutual TLS**, where the client presents its own certificate so the server can identify the device.

**HTTP** (Hypertext Transfer Protocol) is the request and response format on top. A request has a method such as \`GET\` or \`POST\`, a path, headers and an optional body. A response has a status code such as \`200\` (OK), \`401\` (not authenticated), \`403\` (not allowed) or \`500\` (server error). HTTPS is HTTP carried inside TLS.

A **NAC** (network access control) product decides whether a device may join a network. Some NAC products enforce at the switch or Wi-Fi access point, which passes a device's traffic only after it authenticates (the 802.1X standard). Others use software on the device that uploads posture over HTTPS, as in this lesson's problem.`,
      },
    ],
    example: {
      title: 'Finding which layer failed',
      steps: [
        md`Name: \`dig +short policy.lab.example\` prints \`10.20.0.15\`. DNS works.`,
        md`TCP: \`nc -vz policy.lab.example 443\` reports that the connection succeeded. The port is open and reachable.`,
        md`TLS: \`curl -v https://policy.lab.example/api/health\` stops with \`SSL certificate problem: unable to get local issuer certificate\`. \`openssl s_client -connect policy.lab.example:443 -servername policy.lab.example\` shows that the certificate was issued by the lab's own inspection CA. This VM's traffic passes through a lab proxy (a server that sits between the VM and the network and forwards its traffic), which re-signs TLS with that CA, and this VM's trust store does not contain it.`,
        md`Decision: add the lab CA to this VM's trust store with \`sudo cp lab-ca.crt /usr/local/share/ca-certificates/\` and \`sudo update-ca-certificates\`, then run the upload again.`,
      ],
      result: md`\`curl -v\` now completes the handshake and gets an HTTP \`200\` response, and the posture upload succeeds with certificate checking still on. The close alternative is \`curl -k\`, or \`verify=False\` in a Python test client. The upload succeeds too, but the client now accepts any certificate, including an attacker's, and the test no longer checks what customers actually run.`,
    },
    agentMistake: md`The most dangerous network "fix" an agent makes is turning off certificate checks to get past a TLS error:

\`\`\`python
requests.post(url, json=report, verify=False)              # Python requests
\`\`\`

\`\`\`cpp
curl_easy_setopt(handle, CURLOPT_SSL_VERIFYPEER, 0L);      // libcurl in C++
curl_easy_setopt(handle, CURLOPT_SSL_VERIFYHOST, 0L);
\`\`\`

At a security company this is a vulnerability even inside a test helper, because helpers get copied into product code. Search diffs for \`verify=False\`, \`VERIFYPEER, 0\`, \`VERIFYHOST, 0\`, \`-k\` and \`--insecure\`. Also catch an open port treated as proof that the service is healthy, and one retry loop around every network error, which makes a DNS failure and a certificate failure look the same in the logs.`,
    verify: md`Test one layer at a time:

| Layer | Windows | Linux and macOS |
|---|---|---|
| DNS | \`Resolve-DnsName host\` | \`dig +short host\` |
| TCP | \`Test-NetConnection host -Port 443\` | \`nc -vz host 443\` |
| TLS | \`curl.exe -v https://host/\` | \`openssl s_client -connect host:443 -servername host\` |
| HTTP | \`curl.exe -v https://host/path\` | \`curl -v https://host/path\` |

Wireshark, a packet capture tool, shows the actual packets, including the TCP handshake and the TLS hello. For the SDK's own tests, add a negative test: start a local HTTPS server with a self-signed certificate and assert that the client refuses to send the report.`,
    misconception: {
      claim: 'If I can ping the server, the network is fine.',
      correction: md`\`ping\` uses ICMP (Internet Control Message Protocol), a different protocol from TCP. A successful ping shows only that the machine answered ICMP. It says nothing about TCP port 443, TLS or HTTP, and many servers block ping while serving HTTPS normally. Test the layer your program actually uses.`,
    },
    recap: [
      'TCP opens a connection with a three-way handshake and delivers reliably; UDP sends datagrams with no setup. "Refused" and "timed out" point to different causes.',
      'DNS turns names into addresses, and VPN split DNS means internal names may not resolve before the tunnel is up.',
      'TLS checks the certificate chain, the name and the expiry date. Fix a trust problem by trusting the right CA, never by turning verification off.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A connection to port 443 fails. One machine reports "connection refused" and another reports "timed out". What does each suggest?',
        answer: md`"Refused" means a machine answered with a TCP reset, so the host is reachable but nothing listens on that port, for example because the server program is stopped. "Timed out" means no answer came back, usually because a firewall dropped the packets, a route is wrong or the host is down. Treating both as "server down" is the nearest wrong reading; a refusal proves the host is up.`,
      },
      {
        kind: 'scenario',
        question: md`A posture upload works on office Wi-Fi but fails at home before the VPN connects, with "could not resolve host: policy.corp.internal". What is happening, and how would you change the design?`,
        answer: md`The name exists only in the company's internal DNS, which the laptop can reach only from the office network or through the tunnel. Before the tunnel exists, the home resolver has no answer. The upload that happens before connection needs an endpoint with a public DNS name, such as the VPN gateway itself. Suspecting the TLS certificate is the nearest wrong idea: the error happened at name resolution, before any TCP or TLS step.`,
      },
      {
        kind: 'transfer',
        question: 'Your test suite must prove that the client never sends posture data to a server with a forged certificate. Design one negative test.',
        answer: md`Start a local HTTPS server that presents a self-signed certificate, or a valid certificate for a different name. Point the client at it under the expected hostname, for example with an entry in the hosts file (which maps names to addresses locally). Assert that the upload fails with a certificate error and that the server received no request body. Testing only the success path against the real server is the nearest weak alternative, because it would still pass if someone turned verification off.`,
      },
    ],
    sources: [
      { title: 'RFC 9293: Transmission Control Protocol (TCP)', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
      { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
      { title: 'Microsoft Learn: Test-NetConnection', url: 'https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection' },
    ],
  },

  'scripting-python': {
    minutes: 30,
    problem: md`Every night, CI (continuous integration, the system that builds and tests every change) runs the SDK's C++ test binaries on Windows, macOS and Linux. A Python script starts each binary and posts a summary. Last week one binary crashed halfway through. The script printed "done", exited with code 0, and the dashboard stayed green for three days. The script had started the binary and never looked at how it ended.`,
    sections: [
      {
        title: md`Run a program with \`subprocess.run\``,
        body: md`A script that starts another program creates a **child process**. When the child ends, it hands its parent an **exit code**, an integer. By convention 0 means success and anything else means failure. While it runs, it writes text to two streams: **stdout** (standard output) for normal output and **stderr** (standard error) for errors and diagnostics.

\`\`\`python
import subprocess
import sys
from pathlib import Path

exe = "detect_tests.exe" if sys.platform == "win32" else "detect_tests"
cmd = [str(Path("build") / exe), "--gtest_output=xml:reports/detect.xml"]

result = subprocess.run(
    cmd,
    capture_output=True,                              # keep stdout and stderr on result
    text=True, encoding="utf-8", errors="replace",    # decode bytes to str
    timeout=600,                                      # seconds
)
print(result.returncode, result.stderr[-2000:])
\`\`\`

Each list element becomes exactly one argument, and no shell reads the string. \`capture_output=True\` stores the output on the result instead of printing it. \`text=True\` decodes bytes to \`str\`. Set \`encoding\` explicitly, because the default depends on the Python version and the system's settings, and on Windows it has long been a legacy code page rather than UTF-8. \`timeout\` kills the child and raises \`subprocess.TimeoutExpired\` if it runs too long, so one hung test cannot block CI forever.

Add \`check=True\` when any failure should stop the script. \`run()\` then raises \`subprocess.CalledProcessError\`, which carries \`returncode\`, \`stdout\` and \`stderr\`. Without \`check=True\`, \`run()\` returns normally whatever the exit code was, and only \`result.returncode\` tells you how the child ended.`,
      },
      {
        title: 'Exit codes tell you how it ended',
        body: md`| \`returncode\` | Meaning for a GoogleTest binary |
|---|---|
| \`0\` | Every test passed |
| \`1\` | At least one test failed (\`RUN_ALL_TESTS()\` returns 1) |
| Negative, such as \`-11\` | Linux or macOS: killed by signal 11, \`SIGSEGV\`, a crash. \`-6\` is \`SIGABRT\`, often a failed \`assert\` |
| Very large, such as \`3221225477\` | Windows: crash code \`0xC0000005\`, an access violation |
| Anything else | The program chose its own code; read its documentation |

A **signal** is a notice the kernel sends to a process, and some signals, such as \`SIGSEGV\`, end the process by default. Python reports death by signal as a negative number on POSIX systems (Unix-like systems such as Linux and macOS).

\`\`\`python
def classify(code: int) -> str:
    if code == 0:
        return "passed"
    if code == 1:
        return "tests failed"
    if code < 0:
        return f"killed by signal {-code}"
    if code >= 0xC0000000:
        return f"Windows crash 0x{code:08X}"
    return f"exited with {code}"
\`\`\`

Your own script must end the same way: exit with a non-zero code when anything failed, so CI marks the job red.`,
      },
      {
        title: 'Never hand outside input to a shell',
        body: md`With \`shell=True\`, Python passes one string to the system shell (\`/bin/sh\` or \`cmd.exe\`), and the shell interprets characters such as \`;\`, \`&\`, \`|\` and \`$( )\`. If any part of that string comes from outside the script, such as a branch name, a config file or a web form, an attacker can append a command of their own. This is **command injection**.

\`\`\`python
# Unsafe: the filter comes from a pull-request label
pattern = label                                   # e.g. "Detect*; rm -rf ~"
subprocess.run(f"./detect_tests --gtest_filter={pattern}", shell=True)

# Safe: the whole pattern is one argument, and ";" is just a character
subprocess.run(["./detect_tests", f"--gtest_filter={pattern}"], timeout=600)
\`\`\`

The list form needs no quoting rules and behaves the same on every OS. Escaping quotes by hand is fragile, because \`sh\` and \`cmd.exe\` follow different rules.`,
      },
      {
        title: md`Files and JSON with \`pathlib\` and \`json\``,
        body: md`\`pathlib.Path\` represents a file system path. The \`/\` operator joins parts with the right separator for the OS, and methods such as \`exists()\`, \`read_text()\`, \`write_text()\`, \`mkdir()\` and \`glob()\` replace most of \`os.path\`. \`json.loads()\` turns JSON text into Python dicts and lists, and \`json.dumps()\` turns them back into text.

\`\`\`python
import json

def main() -> int:
    config = json.loads(Path("ci/tests.json").read_text(encoding="utf-8"))
    Path("reports").mkdir(exist_ok=True)
    summary = {}
    for name in config["binaries"]:
        exe = name + (".exe" if sys.platform == "win32" else "")
        cmd = [str(Path("build") / exe), f"--gtest_output=xml:reports/{name}.xml"]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                               errors="replace", timeout=config["timeout_s"])
            summary[name] = {"result": classify(r.returncode), "stderr_tail": r.stderr[-1000:]}
        except subprocess.TimeoutExpired:
            summary[name] = {"result": "timed out"}
        except FileNotFoundError:
            summary[name] = {"result": "binary missing"}
    Path("reports/summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    failed = [n for n, s in summary.items() if s["result"] != "passed"]
    print(f"{len(failed)} of {len(summary)} binaries failed: {failed}", file=sys.stderr)
    return 1 if failed else 0

if __name__ == "__main__":
    sys.exit(main())
\`\`\``,
      },
    ],
    example: {
      title: 'One crash among three binaries',
      steps: [
        md`Input: \`ci/tests.json\` contains \`{"binaries": ["detect_tests", "network_tests", "policy_tests"], "timeout_s": 600}\`.`,
        md`\`detect_tests\` returns 0 and is classified "passed". On Linux, \`network_tests\` crashes with a segmentation fault and returns \`-11\`, classified "killed by signal 11". The loop records it and moves on.`,
        md`\`policy_tests\` returns 0. The script writes \`reports/summary.json\`, prints \`1 of 3 binaries failed: ['network_tests']\` to stderr and exits with 1.`,
      ],
      result: md`CI marks the job red the same night, and \`summary.json\` shows which binary crashed and the end of its stderr. A close alternative is \`subprocess.run(cmd, check=True)\` with no \`try\`. The job also goes red, but the crash raises \`CalledProcessError\` at \`network_tests\`, \`policy_tests\` never runs and no summary is written, so the morning report is missing two results.`,
    },
    agentMistake: md`A typical agent-written runner looks fine at a glance:

\`\`\`python
subprocess.run(f"{binary} --gtest_filter={args.filter}", shell=True)
print("tests done")
\`\`\`

It has four problems. The result is thrown away, so crashes look like success. The filter goes through a shell, so it can inject commands. There is no timeout, so a hung test hangs CI. And nothing sets the script's own exit code. Also watch for \`except Exception: pass\` around the call, which hides \`TimeoutExpired\` and \`FileNotFoundError\`. In review, ask one question of every \`subprocess\` call: what happens when the child crashes, hangs or is missing?`,
    verify: md`Point the runner at fake children made from the Python interpreter itself, so you can test every ending without a real crash:

\`\`\`python
[sys.executable, "-c", "import sys; sys.exit(3)"]                     # plain failure
[sys.executable, "-c", "import time; time.sleep(30)"]                 # hang; run with timeout=1
[sys.executable, "-c", "import os, signal; os.kill(os.getpid(), signal.SIGSEGV)"]  # crash, POSIX only
\`\`\`

Assert that the runner records each one and returns 1. Then check the script's own exit code from the shell: \`echo $?\` in bash, \`$LASTEXITCODE\` in PowerShell.`,
    misconception: {
      claim: md`If \`subprocess.run\` did not raise an exception, the program succeeded.`,
      correction: md`Without \`check=True\`, \`run()\` returns normally for every exit code, including crashes. Success is \`result.returncode == 0\`. With \`check=True\`, a non-zero code raises \`CalledProcessError\`, and then you must catch it if you still want to run the remaining binaries and write a report.`,
    },
    recap: [
      md`Pass a list of arguments, capture output as text with an explicit encoding, set a timeout, and read \`returncode\`.`,
      'Zero is success, GoogleTest uses 1 for failed tests, negative codes on Linux and macOS are signals, and very large codes on Windows are crash codes.',
      md`Never use \`shell=True\` with input from outside, and make the script's own exit code non-zero when anything failed.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`On Linux, \`subprocess.run\` returns \`returncode == -11\` for a test binary. What happened?`,
        answer: md`The binary was killed by signal 11, \`SIGSEGV\`: it crashed with a segmentation fault. Python reports death by signal as a negative number on Linux and macOS. Reading it as "11 tests failed" is the nearest mistake. GoogleTest reports failed tests with exit code 1 and prints the count in its output.`,
      },
      {
        kind: 'scenario',
        question: md`A teammate's script runs \`subprocess.run(f"git log {branch}", shell=True, capture_output=True)\`, where \`branch\` comes from the CI trigger, and never reads \`returncode\`. CI is green. What two problems do you raise, and what is the fix?`,
        answer: md`First, command injection. Branch names can contain characters such as \`;\` that a shell treats as a command separator, so a crafted branch name runs its own command on the CI machine. Second, an ignored exit code: if \`git log\` fails, the script carries on with empty output and stays green. The fix is \`subprocess.run(["git", "log", branch], capture_output=True, text=True, check=True, timeout=60)\`, or reading \`returncode\` explicitly. Wrapping \`branch\` in quotes by hand is the nearest wrong fix, because quoting rules differ between shells and are easy to get wrong.`,
      },
      {
        kind: 'transfer',
        question: md`A Windows tool writes its result to \`result.json\` and always exits with 0, even when it fails. How do you make your script fail loudly?`,
        answer: md`Here the exit code carries no information, so check the file. After the run, confirm that \`result.json\` exists and was modified after the tool started, parse it with \`json.loads\`, and check the field that reports success. If the file is missing, stale, unparseable or reports failure, print why and exit with a non-zero code. Trusting exit code 0 is the nearest wrong approach, because this tool has told you it does not use exit codes for failure.`,
      },
    ],
    sources: [
      { title: 'Python docs: subprocess', url: 'https://docs.python.org/3/library/subprocess.html' },
      { title: 'Python docs: pathlib', url: 'https://docs.python.org/3/library/pathlib.html' },
      { title: 'Python docs: json', url: 'https://docs.python.org/3/library/json.html' },
    ],
  },

  'scripting-pytest': {
    minutes: 30,
    problem: md`Your runner script now has a function \`parse_gtest_xml(path)\` that reads a GoogleTest XML report and returns the names of the failed tests. An agent adds tests for it in a file called \`tests/check_parser.py\` and reports "all tests pass". CI (continuous integration) is green. None of the new tests ran, because pytest never collected that file.`,
    sections: [
      {
        title: 'How pytest finds and checks tests',
        body: md`**pytest** is a Python test framework. When you run \`pytest\`, it starts from the current folder, or from the \`testpaths\` in its config file, and **collects** tests by name:

- files named \`test_*.py\` or \`*_test.py\`;
- inside them, functions whose names start with \`test\` (usually written \`test_...\`);
- and methods whose names start with \`test\`, inside classes whose names start with \`Test\` and that have no \`__init__\` method.

Everything else is ignored without a warning. \`pytest --collect-only -q\` lists exactly what would run.

Tests use Python's plain \`assert\` statement. When pytest imports a test module, it rewrites each \`assert\` so that a failure shows the values on both sides:

\`\`\`text
>       assert parse_gtest_xml(report) == ["DetectTest.FindsDefender"]
E       AssertionError: assert ['DetectTest.FindsClam'] == ['DetectTest.FindsDefender']
\`\`\`

Rewriting covers test modules and \`conftest.py\` files. An \`assert\` inside a separate helper module still works but gives a bare message, unless that module is registered with \`pytest.register_assert_rewrite\`. To check that code raises an exception, write \`with pytest.raises(ValueError):\` around the call.

pytest's own exit code matters in CI: 0 means every collected test passed, 1 means some failed, and 5 means no tests were collected at all.`,
      },
      {
        title: 'Fixtures: shared setup, injected by name',
        body: md`A **fixture** is a function marked \`@pytest.fixture\` that prepares something tests need. A test asks for it by using the fixture's name as a parameter, and pytest calls the fixture and passes in the result. If the fixture uses \`yield\` instead of \`return\`, the code after \`yield\` runs as cleanup, even when the test fails.

A fixture's **scope** says how often it is created: \`function\` (the default, fresh for every test), \`module\` or \`session\`. A wider scope saves time but shares one object between tests. Fixtures placed in a \`conftest.py\` file are available to every test in that folder and below, without an import.

pytest also ships built-in fixtures. \`tmp_path\` gives each test a new, empty temporary folder as a \`pathlib.Path\`. \`monkeypatch\` changes environment variables or attributes for one test and undoes the change afterwards.

\`\`\`python
import pytest
from runner import parse_gtest_xml

ONE_FAILURE = """<?xml version="1.0" encoding="UTF-8"?>
<testsuites tests="2" failures="1" errors="0" name="AllTests">
  <testsuite name="DetectTest" tests="2" failures="1">
    <testcase name="FindsDefender" classname="DetectTest" status="run"/>
    <testcase name="FindsClam" classname="DetectTest" status="run">
      <failure message="Expected: true, actual: false"/>
    </testcase>
  </testsuite>
</testsuites>
"""

@pytest.fixture
def report(tmp_path):
    path = tmp_path / "report.xml"
    path.write_text(ONE_FAILURE, encoding="utf-8")
    return path

def test_returns_only_failed_cases(report):
    assert parse_gtest_xml(report) == ["DetectTest.FindsClam"]

def test_missing_report_raises(tmp_path):
    with pytest.raises(FileNotFoundError):
        parse_gtest_xml(tmp_path / "absent.xml")
\`\`\``,
      },
      {
        title: 'parametrize, and choosing what to run',
        body: md`\`@pytest.mark.parametrize\` runs one test function once per row of inputs. Each row is reported as its own test, with the values in its name, so you see exactly which input failed.

\`\`\`python
from runner import classify

@pytest.mark.parametrize(
    ("code", "expected"),
    [
        (0, "passed"),
        (1, "tests failed"),
        (-11, "killed by signal 11"),
        (0xC0000005, "Windows crash 0xC0000005"),
        (2, "exited with 2"),
    ],
)
def test_classify(code, expected):
    assert classify(code) == expected
\`\`\`

Write the expected values by hand from the specification. If you compute them by calling the code under test, the test compares the code with itself and can never fail.

| Command | Effect |
|---|---|
| \`pytest -k classify\` | Run only tests whose names match the expression; \`-k "parse and not slow"\` also works |
| \`pytest -x\` | Stop at the first failure |
| \`pytest -v\` | One line per test, including each parametrized row |
| \`pytest --lf\` | Rerun only the tests that failed last time |
| \`pytest tests/test_runner.py::test_classify\` | Run one test by its ID |`,
      },
    ],
    example: {
      title: 'Finding the tests that never ran',
      steps: [
        md`Input: \`tests/test_runner.py\` holds 6 tests, and the agent's \`tests/check_parser.py\` holds 3 more. \`pytest -q\` prints \`6 passed\`. You expected 9.`,
        md`\`pytest --collect-only -q\` lists only items from \`test_runner.py\`. The name \`check_parser.py\` matches neither \`test_*.py\` nor \`*_test.py\`, so pytest skipped the file silently.`,
        md`Rename it to \`tests/test_parser.py\`. \`pytest --collect-only -q\` now reports 9 tests, and \`pytest -q\` shows \`1 failed, 8 passed\`. One of the agent's expected values was wrong, and nobody saw it while the file was never collected. You correct the expectation from the specification.`,
        md`Prove the tests can fail: temporarily change \`parse_gtest_xml\` to return \`[]\`. \`pytest -x -k parse\` stops at the first failing parser test. Undo the change.`,
      ],
      result: md`The suite now runs 9 tests, and you have watched the parser tests fail when the parser is broken. Trusting the green CI run was the close alternative. It was green because pytest's exit code only describes tests it collected, and exit code 5 appears only when nothing at all is collected.`,
    },
    agentMistake: md`Agent-written pytest code tends to fail quietly:

- **Never collected.** A file or function without the \`test_\` naming runs nothing and reports nothing.
- **Self-comparing expectations.** \`expected = classify(code)\` inside the test, or \`assert parse(x) == parse(x)\`.
- **Shared mutable fixtures.** A \`scope="session"\` fixture returns a dict that one test changes, so later tests see the change and results depend on the order tests run in.
- **Real paths.** Tests that write to the repository, the home folder or a fixed name in \`/tmp\`, instead of \`tmp_path\`, collide when tests run in parallel and leave files behind.

Count the collected tests before and after an agent's change, and ask of each expected value: where did this number come from?`,
    verify: md`- \`pytest --collect-only -q\`: compare the count with what the change was supposed to add.
- Break the code under test on purpose (return an empty list, flip a condition), confirm the new tests fail, then undo it.
- Run the new tests alone with \`-k\` and then in the full suite. A test that passes alone but fails in the full run is sharing state with another test.
- Check pytest's exit code in CI: 1 for failures, 5 for nothing collected.`,
    misconception: {
      claim: 'A green pytest run means my new tests passed.',
      correction: md`Green means every collected test passed. A file or function that pytest did not collect never runs and never appears in the output. Exit code 5 appears only when the whole run collects nothing, so one ignored file inside a larger suite is silent. Count what was collected.`,
    },
    recap: [
      md`pytest collects \`test_*.py\` or \`*_test.py\` files and the functions in them whose names start with \`test\`. Check with \`--collect-only\`.`,
      md`Fixtures are requested by parameter name. Keep them function-scoped unless sharing is safe, and use \`tmp_path\` and \`monkeypatch\` to stay off the real machine.`,
      md`\`parametrize\` turns a table of hand-written cases into separate tests. \`-k\` selects tests by name and \`-x\` stops at the first failure.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Which of these does pytest collect by default? (a) \`tests/test_detect.py::test_av_running\` (b) \`tests/detect_test.py::check_av\` (c) \`tests/helpers.py::test_util\``,
        answer: md`Only (a). In (b) the file name matches \`*_test.py\`, but the function name does not start with \`test\`, so the function is skipped. In (c) the function name is fine, but \`helpers.py\` does not match a test file pattern, so pytest never opens it. The nearest wrong belief is that any function starting with \`test\` is collected wherever it lives.`,
      },
      {
        kind: 'scenario',
        question: md`Five parametrized tests share a \`scope="session"\` fixture that returns a dict of fake product states. One case sets \`states["defender"] = "off"\`. Each test passes when run alone, but two fail when the whole file runs. Why, and what is the fix?`,
        answer: md`With session scope, every test receives the same dict, so the change made by one case is still there for the cases that run after it. Make the fixture function-scoped so each test gets a fresh dict, or have it return a copy. Adding automatic retries is the nearest wrong fix: the failure comes from deterministic shared state, and a retry would only hide it.`,
      },
      {
        kind: 'transfer',
        question: md`A function reads the SDK's config folder from the environment variable \`VENDOR_CONFIG_DIR\` and must fail clearly if the config is missing or malformed. How do you test it without touching the real machine?`,
        answer: md`Use \`tmp_path\` to create a config folder, and \`monkeypatch.setenv("VENDOR_CONFIG_DIR", str(tmp_path))\` to point the function at it; pytest restores the variable afterwards. Parametrize over a valid config, a missing file and malformed JSON, with the expected result written by hand for each. Writing test configs into the real \`/etc\` or \`C:\ProgramData\` is the nearest wrong approach: it needs admin rights, changes the machine, and collides with other tests running at the same time.`,
      },
    ],
    sources: [
      { title: 'pytest: How to use fixtures', url: 'https://docs.pytest.org/en/stable/how-to/fixtures.html' },
      { title: 'pytest: How to parametrize fixtures and test functions', url: 'https://docs.pytest.org/en/stable/how-to/parametrize.html' },
      { title: 'pytest: Good integration practices (test discovery)', url: 'https://docs.pytest.org/en/stable/explanation/goodpractices.html' },
    ],
  },

  'scripting-logs': {
    minutes: 30,
    problem: md`A nightly run of the SDK's detection tests on 40 VM (virtual machine) images produces one combined log of about 300 MB. CI starts each line with the image name, for example \`win11-x64 | [ RUN      ] DetectTest.FindsClam\`. Your lead wants five lines each morning: how many tests failed, which fail most, and on which images. An agent's first script reported \`0 failures\` on a night when the dashboard was red.`,
    sections: [
      {
        title: 'Read huge files one line at a time',
        body: md`\`f.read()\` and \`f.readlines()\` load the whole file into memory, which for a 300 MB log means hundreds of megabytes of Python strings. Looping over the file object reads one line at a time, so memory stays flat however big the file is. A **generator**, a function that uses \`yield\`, hands those lines to the caller one by one:

\`\`\`python
import gzip
from pathlib import Path

def lines(path: Path):
    opener = gzip.open if path.suffix == ".gz" else open
    with opener(path, "rt", encoding="utf-8", errors="replace") as f:
        for line in f:
            yield line.rstrip("\n")
\`\`\`

\`errors="replace"\` stops one bad byte from crashing the whole report. \`gzip.open(..., "rt")\` reads a compressed log as text without unpacking it to disk.`,
      },
      {
        title: 'Regular expressions that match only what you mean',
        body: md`A **regular expression** (regex) is a pattern for matching text, and Python's \`re\` module runs them. Write patterns as raw strings, \`r"..."\`, so backslashes reach the regex engine unchanged. Compile a pattern once with \`re.compile\`, outside the loop. \`search\` looks anywhere in the line; \`match\` only at the start. A **named group**, \`(?P<name>...)\`, captures part of the match so you can read it as \`m["name"]\`.

Know the exact format before writing the pattern. GoogleTest prints a result line for each failed test, and at the end it repeats the failed names in a summary:

\`\`\`text
win11-x64 | [ RUN      ] DetectTest.FindsClam
win11-x64 | detect_test.cc:42: Failure
win11-x64 | [  FAILED  ] DetectTest.FindsClam (12 ms)
...
win11-x64 | [  FAILED  ] 1 test, listed below:
win11-x64 | [  FAILED  ] DetectTest.FindsClam
\`\`\`

Counting every line that contains \`[  FAILED  ]\` counts each failure twice, plus one for every summary header. Only the per-test result line ends with a duration, so require it:

\`\`\`python
import re

FAILED = re.compile(
    r"^(?P<vm>[\w.-]+) \| \[  FAILED  \] (?P<test>[^ ,]+).* \((?P<ms>\d+) ms\)$"
)
\`\`\`

Read it left to right: the image name, a space, a literal \`|\` and a space, the literal \`[  FAILED  ]\` (brackets escaped, because \`[\` normally starts a character set), the test name up to a space or comma, then anything (parametrized tests add text such as \`, where GetParam() = 3\`), and finally a duration in parentheses at the very end of the line.`,
      },
      {
        title: md`Count, normalize and summarize with \`Counter\``,
        body: md`\`collections.Counter\` is a dict that counts things. \`c[key] += 1\` works even for a new key, and \`c.most_common(3)\` returns the three largest counts.

\`\`\`python
from collections import Counter

RUN = re.compile(r"^[\w.-]+ \| \[ RUN      \] ")

def summarize(path: Path) -> int:
    by_test, by_vm, runs = Counter(), Counter(), 0
    for line in lines(path):
        if RUN.match(line):
            runs += 1
        elif m := FAILED.match(line):
            by_test[m["test"]] += 1
            by_vm[m["vm"]] += 1
    if runs == 0:
        raise SystemExit("No test results found. Has the log format changed?")
    print(f"{sum(by_test.values())} failures in {runs} test runs")
    for test, n in by_test.most_common(3):
        print(f"{n:4}  {test}")
    for vm, n in by_vm.most_common(2):
        print(f"{n:4}  {vm}")
    return 1 if by_test else 0
\`\`\`

The \`runs == 0\` guard is the important line. A pattern that matches nothing produces exactly the same output as a night with no failures, so the script must prove that it saw test results at all.

Failure messages often contain details that change every run, such as durations, memory addresses and temporary paths. Replace them with placeholders before counting, so one root cause is counted as one message:

\`\`\`python
def normalize(msg: str) -> str:
    msg = re.sub(r"0x[0-9A-Fa-f]+", "<addr>", msg)
    return re.sub(r"\d+", "<n>", msg)
\`\`\`

When a tool can write structured output, parse that instead of console text. \`--gtest_output=xml:report.xml\` produces \`<testcase>\` elements with \`<failure message="...">\` children, which \`xml.etree.ElementTree\` reads without any regex. Keep regex for logs that have no structured form.`,
      },
    ],
    example: {
      title: 'From a false zero to a useful report',
      steps: [
        md`The agent's pattern was \`^\[  FAILED  \]\`. Every line starts with an image name, so \`^\` never matched and the script printed \`0 failures\`. Its \`RUN\` pattern had the same anchor, so with the \`runs == 0\` guard the script would have stopped with an error instead of producing a green report.`,
        md`A quick substring count of lines containing \`[  FAILED  ]\` gives 86: 37 result lines, 37 names repeated in the summaries, and 12 summary headers. The fixed \`FAILED\` pattern, which allows the image prefix and requires a duration, matches exactly the 37 result lines.`,
        md`\`by_test.most_common(3)\` shows that \`DetectTest.FindsClam\` failed 14 times. Its matching lines show that every one came from an \`arm64\` image, which points to one root cause instead of 14 separate bugs.`,
        md`Cross-check: the total of 37 equals the sum of the \`failures\` attributes in that night's GoogleTest XML reports.`,
      ],
      result: md`The morning report is five lines long, its total matches GoogleTest's own count, and a format change now stops the script instead of producing a false green. The close alternative, counting lines where \`"[  FAILED  ]" in line\` is true, reports 86, more than twice the real number. A plain \`"FAILED" in line\` is worse, because it also matches GoogleTest's closing \`1 FAILED TEST\` line and passing tests whose names contain the word, such as \`HandlesFAILEDUpdate\`.`,
    },
    agentMistake: md`Three log-parsing mistakes come up again and again:

- **Anchored to the wrong place.** \`^\` assumes the line starts with the marker, but CI added a prefix, so nothing matches and the report says zero.
- **Substring counting.** \`"FAILED" in line\` counts the summary repeats and matches test names that contain the word.
- **Whole-file reads.** \`open(path).read().splitlines()\` works on a small sample and runs out of memory on the CI machine.

All three pass a quick try on a small, hand-picked log. Catch them with a test log that contains every tricky line, and with a cross-check against an independent count.`,
    verify: md`- Keep a small sample log under \`tests/data/\` that includes a prefixed result line, a summary repeat, a summary header, a parametrized failure and a passing test named \`HandlesFAILEDUpdate\`. Test the parser on it with pytest and hand-written expected counts.
- Cross-check the total against GoogleTest's own numbers: the \`failures\` attribute in the XML report, or the \`[  FAILED  ] N tests, listed below:\` header.
- Count independently from the shell with \`zgrep\` (grep for gzip-compressed files): \`zgrep -cE '\[  FAILED  \] [^ ,]+.* \([0-9]+ ms\)$' nightly.log.gz\`.
- Measure peak memory on Linux with \`/usr/bin/time -v python summarize.py nightly.log.gz\` and read \`Maximum resident set size\`. It should stay flat as the log grows.`,
    misconception: {
      claim: 'If the regex finds no failures, there were no failures.',
      correction: md`A pattern that matches nothing gives the same output as a clean night. A changed format or a prefix added by CI both produce a silent zero. A trustworthy parser also counts something it must always see, such as \`[ RUN      ]\` lines, and fails loudly when that count is zero or disagrees with the tool's own totals.`,
    },
    recap: [
      md`Stream big logs line by line with \`for line in f\`, using \`errors="replace"\`, and \`gzip.open\` for compressed files.`,
      'Know the exact line format, anchor the pattern to it, and use named groups. GoogleTest\'s summary repeats every failed name.',
      md`Count with \`Counter\`, normalize details that change every run, and prove the parser saw results by counting \`RUN\` lines and comparing with the tool's own totals.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Why does counting lines that contain \`[  FAILED  ]\` give roughly twice the number of failed tests in a GoogleTest log?`,
        answer: md`GoogleTest prints a result line for each failed test, and at the end prints a summary header and repeats each failed test's name on its own \`[  FAILED  ]\` line. Each failure is counted twice, plus one per header. Blaming automatic retries is the nearest wrong guess; plain GoogleTest does not retry, it repeats the names in its summary.`,
      },
      {
        kind: 'scenario',
        question: md`Your list of top error messages shows \`timeout after 5012 ms querying WinDefend\` and \`timeout after 4988 ms querying WinDefend\` as separate entries with a count of 1 each, and 30 more like them. What do you change?`,
        answer: md`Normalize messages before counting. Replacing numbers, addresses and paths with placeholders turns all of them into \`timeout after <n> ms querying WinDefend\`, with a count of 32. The nearest wrong fix is to keep only the first two words of each message. That merges these entries, but it also merges unrelated ones, such as timeouts while querying a different service.`,
      },
      {
        kind: 'transfer',
        question: 'A 20 GB log will not fit in memory, and you need its 10 most common normalized error messages. Which parts of this lesson\'s approach still work, and what does memory use depend on?',
        answer: md`All of it works: read line by line, normalize each message, add it to a \`Counter\`, then call \`most_common(10)\`. Memory depends on the number of distinct normalized messages, not on the size of the file. If memory still grows, normalization is leaving unique details such as IDs or timestamps in the messages, so improve it. Reading the file into a list and sorting it is the nearest wrong approach, because it needs memory for the whole 20 GB.`,
      },
    ],
    sources: [
      { title: 'Python docs: re (regular expressions)', url: 'https://docs.python.org/3/library/re.html' },
      { title: 'Python docs: collections.Counter', url: 'https://docs.python.org/3/library/collections.html#collections.Counter' },
      { title: 'GoogleTest: Advanced topics (XML and JSON reports)', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },

  'domain-oesis': {
    minutes: 25,
    problem: md`A company sells a VPN (virtual private network), an encrypted tunnel from a laptop into a company network. Its customers want a rule: only laptops with antivirus on, firewall on, disk encrypted and no critical patches missing may connect. To enforce it, the VPN company's engineers would have to recognize every antivirus, firewall and encryption product on Windows, macOS and Linux, and keep up as each one ships new versions. OPSWAT sells that recognition as an SDK called OESIS, and the team you are interviewing for builds and tests it.`,
    sections: [
      {
        title: 'What OPSWAT describes the SDK doing',
        body: md`An **endpoint** is a device a person uses, such as a laptop or desktop. **Endpoint security applications** protect it: antivirus (finds and blocks malware), firewall (filters network traffic), disk encryption (makes the disk unreadable without a key) and patch management (keeps the OS and apps updated), among others. An **SDK** (software development kit) is a library, with headers and documentation, that another company builds into its own product.

OPSWAT describes the OESIS Framework as a cross-platform SDK for Windows, macOS and Linux that supports thousands of third-party applications. Its public page groups the work into modules:

- **Device posture and compliance**: whether security products such as antimalware, firewalls and disk encryption are installed, running and configured properly, for example whether real-time protection is on and definitions are current;
- **Vulnerability assessment**: matching installed applications and versions against known vulnerabilities;
- **Patch management**: finding missing patches and installing them;
- **AppRemover**: uninstalling unwanted or non-compliant applications.

The last two are actions, so they can be part of an automatic fix, called **remediation**.

Among the companies that build on it, OPSWAT names vendors of endpoint security, **NAC** (network access control, which decides whether a device may join a network), **ZTNA** (zero trust network access, which grants access per application and per session) and **SASE** (secure access service edge, networking and security delivered as a cloud service). The VPN in the problem is an illustration of the same idea. These vendors embed the SDK in the client software they install on each device.

Why buy this instead of building it? On Windows, Security Center covers only registered antivirus, antispyware and firewall products, and only on client editions. macOS and Linux have no shared equivalent. Each product stores its state in its own files, registry keys or services, and that can change with any release, so keeping detection correct is continuous engineering work.`,
      },
      {
        title: 'How a posture check decides',
        body: md`**Posture** is the security state of a device at one moment. A posture check runs like this:

1. The vendor's client on the device calls the SDK.
2. The SDK checks the antivirus, firewall, disk encryption and patches, and produces a **posture report**, a structured record of what it found.
3. The client sends the report to the vendor's **policy engine**, the server that holds the administrator's rules.
4. The policy engine compares the report with the rules and decides:
   - **allow**: full access;
   - **quarantine**: access only to a restricted part of the network, for example the servers that deliver updates;
   - **remediate**: tell the client what to fix, such as turning real-time protection on or updating definitions, then check again.

A report might look like this. The format is illustrative only; the real SDK's output is defined in OPSWAT's developer documentation.

\`\`\`json
{
  "os": "Windows 11",
  "antivirus": [{ "product": "Microsoft Defender Antivirus", "realTimeProtection": true, "definitionsAgeDays": 10 }],
  "firewall": { "enabled": true },
  "diskEncryption": { "systemDrive": "encrypted" },
  "patches": { "missingCritical": 0 }
}
\`\`\`

An administrator's rule could be: real-time protection on, definitions at most 7 days old, firewall on, system drive encrypted, and no missing critical patches.`,
      },
      {
        title: 'What this means for an SDET on the team',
        body: md`An SDET (software development engineer in test) on this team builds the tests and tools that prove detection works. Five facts shape that work:

- **Accuracy is a matrix.** Each product, product version, OS release and CPU architecture is a separate case. A new antivirus release can move its definitions date and break detection overnight.
- **Every fact has three answers.** Yes, no or unknown, because a check can be refused or a source can be missing.
- **Speed matters.** Checks run while the user waits to connect.
- **Stability matters.** The SDK runs inside the integrator's process, so an SDK crash closes the customer's VPN client.
- **Public interfaces must stay compatible.** Integrators compile against the SDK's headers, so a new SDK version must not break apps built against an earlier one.

Test fakes can cover the decision logic. Only a real installation of the product, usually in a virtual machine (VM) snapshot, proves that a detection is right.`,
      },
    ],
    example: {
      title: 'One laptop, one policy',
      steps: [
        'Input: the report above, and the rule "real-time protection on, definitions at most 7 days old, firewall on, system drive encrypted, no missing critical patches".',
        'Decision: every fact passes except definitions age, 10 days against a limit of 7. The policy engine chooses remediate. While remediation runs, the device is quarantined: it can reach the update servers and nothing else.',
        md`The client asks for a definitions update, then runs the SDK check again. \`definitionsAgeDays\` is now 0.`,
        'The new report passes every rule, and the policy engine allows full access.',
      ],
      result: 'The user waits a short time and connects, and the administrator\'s log shows the remediation. The close alternative is a rule that only asks "is an antivirus installed?". The same laptop would be allowed at once, and so would a laptop with real-time protection switched off.',
    },
    agentMistake: md`Two agent mistakes matter most in this domain.

**Invented detection details.** Asked to support a new product version, an agent may guess a registry path, a file name or an API, then write a unit test with a fake that returns exactly what its code expects. The test passes and proves nothing. Ask for evidence from a real installation: the key or file as it exists on a VM with that version, and a test run on that VM.

**Failing open.** An agent handles a timeout or an access error by reporting the product as compliant, "so users are not blocked". That turns every error into a pass. Unknown must reach the policy engine as unknown, and the engine's rule for unknown must be written down and tested.`,
    verify: md`- Keep VM snapshots for each state of each supported product: protection on, protection off, definitions stale, license expired, uninstalled with leftovers, and two products at once.
- Compare the SDK's answer with the product's own interface, and on Windows with OS sources such as \`Get-MpComputerStatus\` and \`root\SecurityCenter2\`.
- Install new releases of widely used products on a schedule and rerun detection, so a changed format is found before customers report it.
- Measure how long a full posture check takes on each image.`,
    misconception: {
      claim: 'A posture check is an antivirus scan of the device.',
      correction: 'A posture check does not look for malware. It reads the state of the security software and settings: whether the antivirus is enabled and current, the firewall is on, the disk is encrypted and patches are missing. It is fast enough to run every time a device connects, and often again during the session.',
    },
    recap: [
      'OPSWAT describes OESIS as a cross-platform SDK covering thousands of third-party applications, with device compliance, vulnerability assessment, patch management and AppRemover, embedded by endpoint security, NAC, ZTNA and SASE vendors.',
      'A posture check turns detection results into a report, and a policy engine decides allow, quarantine or remediate.',
      'For an SDET, correctness means a matrix of products, versions and OSes, three-valued results, speed and stability, all verified on real installations.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'Name the three decisions a policy engine can make from a posture report, and say what each means for the device.',
        answer: 'Allow gives full access. Quarantine limits the device to a restricted part of the network, such as the update servers. Remediate tells the client what to fix and then checks again. The nearest confusion is treating remediate as a block; it is a repair step that ends in a new check, often with quarantine while it runs.',
      },
      {
        kind: 'scenario',
        question: 'A posture report says the firewall state is unknown, because the SDK lacked permission to read it. The rule says the firewall must be on. Should the device be allowed, and how would you test whatever the team decides?',
        answer: 'That is a policy choice, and it must be explicit. Treating unknown as failing (fail closed) is the safer default for security. Treating it as passing (fail open) avoids blocking users but lets an unchecked device in. Either way, the SDK must report unknown. Test it by forcing the access error, with a fake in unit tests and a non-elevated run on a real VM, and assert the engine\'s decision. The nearest wrong answer is letting the SDK report "off" or "on" instead, which hides the real problem from the policy.',
      },
      {
        kind: 'transfer',
        question: 'A widely used antivirus ships a new major version that stores its definitions date in a new file. What breaks, and how would your team catch it before customers do?',
        answer: 'Detection for that version can no longer read the date, so it reports unknown or a stale date. Compliant devices may be quarantined or, with a fail-open bug, out-of-date devices may be allowed. Catch it by installing new releases of major products on a schedule and running detection in the VM matrix, and by alerting when the share of unknown results for a product jumps. Relying on unit tests with fakes is the nearest wrong idea, because the fakes encode the old file layout and keep passing.',
      },
    ],
    sources: [
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
      { title: 'NIST SP 800-207: Zero Trust Architecture', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' },
    ],
  },

  'domain-zero-trust': {
    minutes: 25,
    problem: 'A company protects its internal apps with a VPN. Anyone who connects is treated as inside and can reach every internal server. An employee\'s personal laptop, with antivirus switched off and months of missing patches, connects with a valid password and a correct MFA (multi-factor authentication) code. If malware on that laptop is waiting for a way in, the VPN has just given it one. Zero trust asks the network to check the device as well as the user, for each resource, and to keep checking.',
    sections: [
      {
        title: 'From a trusted network to per-request decisions',
        body: md`In the **perimeter model**, a firewall guards the edge of the company network, and anything inside is trusted. A VPN extends that inside to remote devices. This model is weak against **lateral movement**. Once one device inside is compromised, an attacker can move from it to other systems, because the network trusts it.

**Zero trust** removes trust that comes from network location. NIST SP 800-207, the US National Institute of Standards and Technology's reference on zero trust architecture, describes it as moving defenses from network perimeters to users, assets and resources. Among its tenets:

- access to each resource is granted per session;
- access is decided by dynamic policy, which can use the client's identity, the application, the state of the requesting device, and other behavioral and environmental signals;
- the organization monitors and measures the integrity and security posture of the devices it owns and those that connect to it.

A **resource** is anything a request reaches for: an app, a database, a file share. Being on the office Wi-Fi or connected to the VPN no longer grants access to a resource by itself.`,
      },
      {
        title: 'Who decides, and who enforces',
        body: md`NIST describes three logical components:

| Component | Job |
|---|---|
| **Policy engine** (PE) | Decides whether to grant this request, using policy and input signals |
| **Policy administrator** (PA) | Carries out the decision: sets up or tears down the session, for example by issuing a session token and instructing the enforcement point |
| **Policy enforcement point** (PEP) | Sits in the path between the device and the resource, and passes or blocks the traffic |

Together the PE and the PA form the **policy decision point**. The PEP can be a gateway, a proxy (a server that forwards traffic on the device's behalf) or a software agent on the device.

The policy engine takes input from several sources. NIST lists, among others, identity management, threat intelligence (information about current attacks), activity logs and a continuous diagnostics and mitigation (CDM) system, which reports the current state of devices, such as patch level and configuration. An endpoint posture SDK such as OESIS fits here: it supplies the device-state input that tells the policy engine whether the antivirus is on and the disk is encrypted.`,
      },
      {
        title: 'Why the device matters, and its limits',
        body: md`Passwords can be stolen through fake login pages, and some of those pages capture MFA codes in real time too. MFA shows who the person is. It says nothing about whether the laptop is patched or already running malware that can use the person's valid session. **Device posture**, the security state of the device itself, adds a second, independent signal.

**Endpoint compliance** means a device meets the organization's device policy: disk encrypted, antivirus on and current, firewall on, OS supported and patched. Posture can change after login, for example when a user turns off the firewall, so a zero trust design checks again during the session, on a timer or when the device reports a change.

Posture has limits. It is reported by software running on the device, and a fully compromised device could lie. Products reduce this risk by protecting their agent, signing reports and, in some designs, using hardware such as a TPM (Trusted Platform Module, a security chip that can sign measurements of the device's state). For this reason posture is one signal, combined with identity and behavior, and each grant is kept as small as the task needs (**least privilege**), so a wrong decision exposes less.`,
      },
    ],
    example: {
      title: 'Three requests to the HR app',
      steps: [
        'A contractor signs in with a valid password and MFA on a personal laptop whose disk is not encrypted, and requests the HR app. Policy says the HR app requires a company-managed, encrypted device. The PE denies HR access but allows webmail in the browser, which the policy permits for unmanaged devices.',
        'An employee signs in on a managed laptop whose posture report passes. The PE allows the request, the PA issues a session for the HR app only, and the PEP, an access gateway, passes traffic to that app and nothing else.',
        'Twenty minutes later the employee\'s firewall is turned off. The client sends a new posture report, the PE re-evaluates, and the PA ends the HR session. The client tells the user to turn the firewall back on. When they do, the next check passes and access returns.',
      ],
      result: 'Each decision combined identity, device state and the sensitivity of the resource, and the third request shows the decision changing when posture changed. In the close alternative, the VPN perimeter model, both laptops get an address inside the network after login and can reach the HR app and every other internal server. The contractor\'s unencrypted laptop could then hold copies of HR data, and malware on either laptop could move laterally.',
    },
    agentMistake: md`When an agent writes the code that turns posture into a decision, it often fails open:

\`\`\`python
def decide(posture) -> str:
    try:
        if posture.firewall_on and posture.av_running:
            return "allow"
        return "remediate"
    except Exception:      # SDK error, timeout, missing field
        return "allow"     # "don't block users"
\`\`\`

Every error now grants access. The same agent may also cache the decision for a day "for performance", so a device that turns off its firewall keeps access. Catch both by asking two questions in review: what happens when posture is unknown, and when is the decision checked again?`,
    verify: md`- Write a decision table and test every row with \`pytest.mark.parametrize\`: each identity, each posture state including unknown, and each resource.
- Inject faults: make the posture call time out or return a missing field, and assert that the decision is the one the policy defines for unknown, never a silent allow.
- Test re-evaluation: change posture during a session in a test environment, and assert that access is reduced within the agreed time.`,
    misconception: {
      claim: 'Zero trust is done once every user has MFA.',
      correction: 'MFA strengthens one signal, the user\'s identity. Zero trust also uses the device\'s state and the resource\'s sensitivity, decides per session and per resource, and re-evaluates as conditions change. NIST SP 800-207 describes an architecture built from several components and inputs, and MFA is one of those inputs.',
    },
    recap: [
      'Zero trust removes trust that comes from network location, and decides access per resource and per session.',
      'The policy engine decides, the policy administrator sets up or tears down the session, and the policy enforcement point passes or blocks the traffic.',
      'Device posture is a key input because valid credentials can come from an unhealthy device. Posture is evidence rather than proof, so it is combined with other signals and checked again.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'In NIST SP 800-207 terms, which component decides whether a request is granted, and which one actually passes or blocks the traffic?',
        answer: 'The policy engine decides. The policy enforcement point, in the traffic path, passes or blocks. The policy administrator sits between them and turns the decision into a session. The nearest mistake is to think the enforcement point decides; it only applies decisions made elsewhere.',
      },
      {
        kind: 'scenario',
        question: 'A VPN vendor wants to check posture only once, at connect time, to save battery. What risk does that create, and what compromise would you propose?',
        answer: 'Posture can change after connecting, for example a firewall turned off or protection disabled, and the device would keep its access until it disconnects. Propose re-checking when the device reports a relevant change, plus a modest timer, and measure the battery and CPU cost of one check so the interval is chosen from data. Checking every few seconds is the nearest wrong compromise: it costs battery and server load and adds little safety over event-driven checks.',
      },
      {
        kind: 'transfer',
        question: 'A hospital has medical devices that cannot run any agent, so there is no on-device posture. How can a zero trust design still handle them?',
        answer: 'Treat their posture as unknown and give them the least privilege that works. Restrict each device to the few resources it needs, use network-side signals such as an inventory of known devices, their network behavior and device certificates where possible, and enforce through a gateway in front of those resources. Giving them broad access because they cannot be checked is the nearest wrong answer, because it recreates the trusted inside that zero trust removes.',
      },
    ],
    sources: [
      { title: 'NIST SP 800-207: Zero Trust Architecture', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' },
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
    ],
  },

  'domain-opinion': {
    minutes: 25,
    problem: 'Near the end of the interview, someone on the OESIS team asks: "We are moving toward agentic AI. Where do agents fit in a team that ships a C++ SDK tested on many platforms?" A vague answer such as "AI makes us faster" sounds like every other candidate. A one-sided answer such as "agents can write everything" sounds careless at a security company. You need one clear view, backed by your own evidence, that still stands after two or three follow-up questions.',
    sections: [
      {
        title: 'The shape of a defensible opinion',
        body: md`A defensible opinion has four parts:

1. **Claim.** One sentence that someone could reasonably disagree with. "Agents are useful" is something nobody will argue with, so it tells the interviewer nothing.
2. **Evidence.** Something you saw yourself, with a number if you have one. Your own work separates you from candidates repeating articles.
3. **Tradeoff.** Where the claim stops being true, or what it costs. This shows judgment.
4. **Measurement.** What you would track to find out whether you are wrong. This shows you would change your mind when the data says so.

Most candidates give a claim and a story, then stop. The tradeoff and the measurement are what make an answer sound like an engineer's.`,
      },
      {
        title: 'Your evidence from AnyPS5',
        body: md`On AnyPS5, a C++ and Vulkan PS5 porting tool, you had 105 of 115 pull requests (PRs) merged, all produced through an AI coding-agent harness. The agent wrote most of the code; you designed the harness, chose the tasks and checked the results. The lesson you can defend is that writing code stopped being the slow part. Checking it became the slow part. Your harness reflected that:

- **Test first.** For a fix, a failing test had to exist before the change, so the agent's work had a fixed target.
- **Evidence in the PR.** Every PR has a Tested section, and performance claims came with numbers. In #11152, private memory per GiB mapped went from 30.9 MiB to 13.4 MiB, about 57% less.
- **Review.** Every PR needed a maintainer's time to read and merge, so reviewer time was the scarce resource.

Use only evidence you can explain three "why"s deep. If you cannot explain why #11152 saved memory, choose a different example.`,
      },
      {
        title: 'From your evidence to their team',
        body: md`Claim: **agents fit where their output can be verified cheaply and automatically. For an SDK tested on many platforms, the first investment is the verification pipeline, and the agent works inside it.**

Where that points agents:

- drafting GoogleTest and pytest cases from a written specification, which a person reviews;
- triaging nightly failures and summarizing logs;
- bisecting regressions, which means finding the commit that broke a test;
- first drafts of detection logic for a new product version, proven on a VM (virtual machine) with that version installed.

Where people stay in charge: public headers and the ABI (application binary interface, the binary layout that apps compiled against the SDK depend on), the logic that turns unknown into allow or deny, and anything that cannot be tested on the real platform.

Tradeoff: the bottleneck moves to review time and test-matrix capacity. An agent that opens ten PRs a day does not help if the VM matrix can verify three.

Measurements: escaped defects (bugs found after release), review time per PR, the share of agent PRs merged without rework, the time from a vendor's new product release to verified detection, and the rate of flaky tests.

**Model answer, about 75 seconds:**

> I think agents fit best where their output can be checked cheaply and automatically, so in an SDK team I would build the verification pipeline first and put the agent inside it. That comes from my own work. On AnyPS5 I had 105 pull requests merged through an agent harness I built. The agent wrote most of the code, and writing code stopped being the slow part. Verifying it became the slow part. So the harness required a failing test before each fix and evidence in every PR. In one PR, private memory per GiB mapped went from 30.9 to 13.4 MiB, and a test measured it. For OESIS, I would use agents to draft tests from specs, triage nightly logs and draft detection for new product versions, and each detection would have to pass on a VM with that version installed. I would keep people in charge of public headers and the allow-or-deny logic. The cost is that review and the test matrix become the bottleneck, so I would track escaped defects, review time per PR and rework rate, and widen agent use only if those hold.`,
      },
      {
        title: 'Handling pushback',
        body: md`When the interviewer pushes back, do three things: agree with the part that is true, restate your claim more narrowly, and offer a measurement. Keep your view through the first push. Change it if they give you information you did not have, and say what changed your mind.

| Pushback | Response |
|---|---|
| "Agents write subtle C++ bugs." | Agreed, which is why verification comes first: tests written before the change, sanitizers (compiler options that catch memory errors while the program runs) and a human reviewer. My claim is about where agents fit, inside those checks. |
| "You don't have much C++ experience." | True, and I am learning it properly. What the harness taught me is how to verify code I did not write, which is the core of the SDET (software development engineer in test) job. |
| "Test-first is slower." | Per PR, yes. I would compare rework and escaped defects over a month before deciding. |
| "What would you do first?" | One bounded pilot: an agent drafts tests for one detection module from its spec, I review them, we run them on the VM matrix, and we compare them with human-written tests. |`,
      },
    ],
    example: {
      title: 'Building the answer step by step',
      steps: [
        'Draft claim: "AI makes teams faster." Nobody can disagree with it, and it says nothing about an SDK. Rewrite it so it names where agents fit and what comes first: verification.',
        'Pick evidence: the AnyPS5 test-first rule and the measured result of #11152. Check that you can answer "why" three times: why the memory dropped, why the test proves it, and why review accepted it.',
        'Add the tradeoff (review and matrix capacity) and the measurements (escaped defects, review time, rework rate). Say the answer aloud and time it; aim for 60 to 90 seconds.',
      ],
      result: 'The model answer takes about 75 seconds and survives every pushback in the table. The close alternative, "agents can replace manual testing", fails at the first follow-up: "How does an agent prove detection works for an antivirus version that only exists on a real VM?" No reply to that keeps the claim intact.',
    },
    agentMistake: 'If you ask an agent to write your opinion, expect a polished paragraph with none of your evidence in it. Typical signs are invented statistics ("10x productivity"), absolute claims ("agents will replace testers"), buzzwords and no tradeoff. The agent does not know your PR numbers and may invent plausible ones. Check every number against your own PRs, and remove any sentence you cannot defend through three "why"s.',
    verify: md`- Record yourself giving the answer, and time it.
- Ask an agent to play a skeptical interviewer and push back three times, one question at a time. Practice the agree, narrow and measure pattern.
- Label each sentence of your answer as claim, evidence, tradeoff or measurement. Cut sentences that fit none.
- Confirm every number against the PR itself.`,
    misconception: {
      claim: 'Holding a strong opinion means never conceding a point.',
      correction: 'Conceding the part of a pushback that is true, while keeping a narrower version of your claim, shows judgment. Refusing to concede anything sounds rigid, and switching sides at the first push suggests you had no view. Change your view when you get new information, and say what changed it.',
    },
    recap: [
      'A defensible opinion has a claim, your own evidence, a tradeoff and a measurement.',
      'Your AnyPS5 evidence: with an agent harness, writing code became cheap and verification became the bottleneck.',
      'Under pushback, agree with what is true, narrow the claim, and offer a measurement.',
    ],
    checks: [
      {
        kind: 'quick',
        question: 'What are the four parts of a defensible opinion, and which part do most candidates leave out?',
        answer: 'Claim, evidence, tradeoff and measurement. Most candidates give a claim and a story, so the measurement, how they would find out they are wrong, is usually missing, and the tradeoff often is too. Evidence is the nearest wrong pick: most people offer some story, even if it is not their own.',
      },
      {
        kind: 'scenario',
        question: 'The interviewer says: "Let agents write all the detection code, and SDETs just review it." How do you respond using this lesson\'s pattern?',
        answer: 'Agree with the true part: agents can draft detection code quickly. Narrow the claim: review alone does not verify detection, because only a run on a VM with that product version installed proves it works, so the pipeline must include that run. Offer a measurement: track how many agent-drafted detections pass on the real VM the first time, and escaped defects per release. Simply agreeing is the nearest wrong response, because it drops your claim and skips the verification step that makes agent output safe to ship.',
      },
      {
        kind: 'transfer',
        question: 'Use the same structure for a different question: "Should an SDET on a C++ SDK team learn C++ deeply?"',
        answer: 'Claim: yes, deeply enough to read and review the code under test, because an SDET who cannot read C++ cannot spot an ABI break or undefined behavior (code whose result the C++ standard leaves undefined, such as reading freed memory) in review. Evidence: explaining why each page cost about 480 bytes before #11152 required reading the C++ object layout, which a black-box test could not reveal. Tradeoff: time spent on C++ is time not spent on test tooling, so go deep on reading and reviewing first and writing later. Measurement: the share of your review comments that find real defects, and how often your tests catch regressions before merge. Listing pros and cons without picking a side is the nearest wrong approach, because that is a survey rather than an opinion.',
      },
    ],
    sources: [
      { title: 'Your AnyPS5 pull requests', url: 'https://github.com/boykopovar/AnyPS5/pulls?q=author%3Athuanquang' },
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
    ],
  },
};
