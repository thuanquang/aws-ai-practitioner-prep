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
    minutes: 38,
    problem: md`OPSWAT's SDK is a library, so it never runs on its own. It runs inside another company's program, for example the VPN client a laptop uses to reach its company's network. So a memory bug in the SDK can crash the customer's app.

Here's a puzzle from a test run. You write a small C++ helper on Linux that calls \`fork()\`, which asks the operating system to start a second copy of the running program. The new copy is called the child, and the original is the parent. Both print the address of the same global variable, and both print the same number. Then the child sets the variable to 42. But the parent still prints 7.

An agent reads the log and says "the write was lost in a race." Is it right? Same address, two different values. To judge that, you need three ideas: what a process owns, how an address turns into real memory, and how a program asks the operating system for help.`,
    sections: [
      {
        title: 'What a process owns, and what its threads share',
        body: md`Let's start with what the operating system (OS) actually manages. A **process** is a running instance of a program. Start the same program twice and you get two processes, each with its own state.

The OS gives every process four things:

- **A private address space.** Pointers hold addresses. The **virtual address space** is the whole range of addresses a process's pointers can hold, and no other process shares it. The next section explains what "virtual" means here.
- **Handles to OS objects.** When a process opens a file, a registry key or a network connection, the OS hands back a small number that stands for it. Windows calls that number a **handle**. Linux and macOS call it a **file descriptor**.
- **A security identity.** Every process runs as some user account, and that account decides what the process may open.
- **One or more threads.**

So what's a thread? A **thread** is one sequence of instructions that the OS schedules onto a CPU core. A process with four threads can be doing four things at once, on four cores.

Each thread keeps a little state to itself. It has its own **stack**. The stack is the memory where the thread's function calls keep their local variables. It also has its own saved copy of the CPU **registers**. Registers are the handful of tiny storage slots inside the CPU where the actual arithmetic happens. Saving them is what lets the OS pause a thread and later resume it exactly where it stopped.

Everything else is shared. All threads in a process see the same address space and the same handles. That sharing is where races come from: two threads can write the same global variable at the same moment, because it is literally the same memory. Two separate processes can't, unless they deliberately ask the OS to set up shared memory.

Why does this matter at OPSWAT? The SDK doesn't get a process of its own. Its code runs inside the integrator's process. The **integrator** is the company that builds the SDK into its own product, such as the VPN vendor. If the SDK reads through a bad pointer, the OS usually ends that whole process, and the customer's VPN client disappears with it.`,
      },
      {
        title: 'How an address becomes real memory',
        body: md`Now back to the fork puzzle. How can two processes print the same address and hold different values there? Because the number in a pointer isn't a spot in the RAM chips. It's a spot on a map, and every process has its own map.

Words you'll need:

- A **virtual address** is the number stored in a C++ pointer. It only means something inside one process.
- A **physical address** is a real location in the RAM chips.
- The **kernel** is the core of the OS. It manages memory, processes and devices, and only the kernel may change a process's map.

The CPU translates every memory access from a virtual address to a physical one. A map entry for every single byte would be enormous, so memory is managed in fixed-size blocks instead. A **page** is a block of virtual addresses, usually 4 KiB on x86-64 Windows and Linux. x86-64 is the 64-bit Intel and AMD processor family in most PCs. Apple silicon Macs use 16 KiB pages.

RAM is cut into blocks of the same size. A **frame** is one page-sized block of physical RAM.

The map itself is the **page table**. The kernel keeps one for each process, and each entry maps one virtual page to one frame. Each entry also carries permission bits, such as present, writable and executable.

Who reads the map? A part of the CPU called the **memory management unit** (MMU). It uses the page table on every memory access, and it caches recent translations so that most accesses stay fast.

Now the puzzle comes apart. Process A and process B can both use virtual address \`0x1000\`. A's page table maps it to one frame. B's page table maps it to a different frame. Same number, different RAM. That's also how the OS keeps one process out of another's memory: your page table normally has no entry that leads to another process's private frames. Any sharing has to be set up on purpose, and the end of this lesson covers how.

What if the MMU finds no valid entry, or the access breaks a permission bit, like a write to a read-only page? Then the CPU raises a **page fault**. A page fault pauses the program and runs kernel code, and the kernel does one of two things:

1. **It fixes the mapping and retries the instruction.** For example, it gives a zero-filled frame to a page touched for the first time, or it makes a private copy of a shared page.
2. **It refuses.** On Windows the program gets an access violation, exception code \`0xC0000005\`. On Linux and macOS the kernel sends the process a signal. A **signal** is a notice from the kernel to a process. This one is \`SIGSEGV\`, short for segmentation fault, and it ends the process unless the program handles it.

The word "fault" makes this sound rare. It isn't. Case 1 happens all the time in every healthy program, and only case 2 is a crash.

Getting usable memory is really three steps: claim a range of addresses, get a promise of storage for it, and get a real frame. Windows lets a program ask for the first two separately through its memory API. \`VirtualAlloc\` with \`MEM_RESERVE\` only claims a range of virtual addresses. \`MEM_COMMIT\` makes Windows promise storage for those pages, but a frame is normally assigned only when a page is first touched. That last step is case 1 of a page fault.

Your AnyPS5 PRs touched the same machinery through code the agent wrote: #10070 describes \`VirtualAlloc2\` placeholders, and #10655 hashes \`MEM_WRITE_WATCH\` memory. Both are requests for the kernel to edit page tables. A **placeholder** is a reserved range of addresses that later calls can split up or replace with real memory.

That's why one process has several memory numbers, and why they rarely agree. Virtual size counts addresses claimed. Private bytes count memory promised. Working set counts what sits in RAM right now.

| Counter | What it counts |
|---|---|
| Virtual size | All reserved address ranges, used or not |
| Private bytes (commit) | Committed memory that only this process can use |
| Working set (Linux: RSS, resident set size) | Pages of this process currently held in physical RAM |`,
      },
      {
        title: 'System calls: how a program asks the kernel for help',
        body: md`The CPU runs code at two privilege levels. **User mode** is where applications run, and the SDK with them. User-mode code can't touch page tables, devices or another process's memory. **Kernel mode** is where the kernel runs, with full access to the machine.

So how does an ordinary program read a file, if it can't touch the disk? It asks the kernel. A **system call** is that request, and it always crosses the boundary the same way:

1. The program puts a call number and its arguments in CPU registers.
2. It executes a special instruction, \`syscall\` on x86-64.
3. The CPU switches to kernel mode and jumps to one fixed kernel entry point.
4. The kernel checks the arguments and the caller's rights, then does the work.
5. It returns to user mode with a result or an error code.

Think of a bank teller's window. You can't walk into the vault, but you can pass a request through the window, and the teller checks it before doing anything. Here's where the analogy stops: no one is using judgment. The kernel applies the same fixed rules to every request.

You'll rarely make a system call by hand. On Windows you call documented functions such as \`ReadFile\` or \`RegQueryValueExW\`, and the system library \`ntdll.dll\` makes the system call for you. The call numbers underneath are undocumented and change between Windows builds, so nobody should depend on them. On Linux, the C library wraps calls such as \`openat\` and \`read\` in the same way.

For the SDK, this boundary has two consequences.

- **Cost.** Every registry read, file open or service query costs at least one system call, which is far slower than an ordinary function call. So reopening the same registry key inside a loop wastes time.
- **Permissions.** The kernel checks rights here, at the boundary. When your code sees "access denied", the kernel made that decision, not your code.`,
      },
    ],
    example: {
      title: 'A forked child changes a variable',
      steps: [
        md`Input: the program below. Build and run it on Linux. On Windows you can use WSL, the Windows Subsystem for Linux, which runs Linux inside Windows. Read the comments first: \`fork()\` returns 0 in the child, so the \`if\` block runs only in the child.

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
\`\`\`

Two lines use syntax you haven't met. \`std::printf\` prints formatted text: each \`%p\` is replaced by an address and each \`%d\` by an \`int\`, in the order the values follow the text, and \`\n\` ends the line. \`static_cast<void*>(&value)\` turns the address of \`value\` into a plain \`void*\`, which is the pointer type \`%p\` expects. And \`pid_t\` is the integer type Linux uses for process IDs, the numbers the OS uses to identify processes.`,
        md`When the program calls \`fork()\`, the kernel creates the child process and gives it a copy of the parent's page table. Notice what it doesn't copy: the RAM. Copying everything would be slow, and the child may never change most of it. So both page tables point at the same frames, and the kernel marks those pages read-only. This trick is called **copy-on-write**: share the frames until someone writes, then copy.`,
        md`The child writes 42. The page is read-only, so the CPU raises a page fault and the kernel takes over. The kernel sees a copy-on-write page, not a real violation. So it copies that one page into a new frame, points the child's page table at the copy with write permission, and retries the write. This time the write succeeds, in the child's own copy.`,
        md`Meanwhile the parent waits in \`waitpid\`, which blocks until the child has exited. That fixes the order of the two prints: the child's line always comes first. Typical output looks like this, though the address changes from run to run:

\`\`\`text
child  0x55d4c6a2b010 = 42
parent 0x55d4c6a2b010 = 7
\`\`\``,
      ],
      result: md`So the parent prints 7 because the two processes really are looking at different memory. They use the same virtual address, but their page tables now map it to different frames. The agent's race diagnosis is wrong on both counts: \`waitpid\` fixes the order of the prints, and the two processes share nothing to race on.

A close alternative makes the difference clear. Replace \`fork()\` with a \`std::thread\` that sets \`value = 42\`, then \`join()\` it to wait for the thread to finish. Now the main thread prints 42, because threads share one address space and one page table.`,
    },
    agentMistake: md`Two agent mistakes come straight out of this lesson.

**Quoting the wrong memory counter.** An agent reports "memory down 80%", but the number came from virtual size. Or it calls a large \`MEM_RESERVE\` a regression, even though nothing was committed. Both claims sound precise and mean little. So ask two questions: which counter did this number come from, and was the workload the same before and after?

**Sending a pointer to another process.** An agent hands a pointer to a separate helper process. It might write it to a file, pass it as a command-line argument, or send it through a pipe. A **pipe** is a channel the OS provides for passing bytes from one process to another. The helper then dereferences the pointer, which means it reads the memory the pointer points to. But that address only means something inside the process that created it. In the helper, the same number is looked up in a different page table.`,
    verify: md`You can see all of this on your own machine.

- **On Linux**, \`grep -E 'VmSize|VmRSS' /proc/<pid>/status\` prints a process's virtual size and its resident memory. Replace \`<pid>\` with the process ID, the number the OS uses to identify the process. To watch system calls happen, run \`strace -f -e trace=openat,read ./helper\`. It prints each of those system calls with its result, including \`EACCES\`, the error a system call returns when the kernel refuses access.
- **On Windows**, \`Get-Process <name> | Select-Object VirtualMemorySize64, PrivateMemorySize64, WorkingSet64\` gives the three counters from the table. For a picture of the whole address space, use Sysinternals VMMap. Sysinternals is a set of free diagnostic tools from Microsoft, and VMMap shows which ranges are reserved, committed and private.
- **In a test**, measure memory with a fixed workload, before and after the change. Your #11152 PR did this: private memory per GiB mapped went from 30.9 MiB to 13.4 MiB.`,
    misconception: {
      claim: 'Two processes that print the same pointer value are looking at the same memory.',
      correction: md`It's a natural guess, and the fork example shows why it's wrong. A pointer value is a virtual address, and each process looks it up in its own page table. So the same address in two processes normally leads to two different frames.

Memory is shared only when the OS is asked to map the same frames into both processes. That happens with shared memory set up on purpose, with a file that both processes map, and with the code of a library both have loaded. On Windows such a library is a **DLL**, short for dynamic-link library, and its read-only code pages can be shared by every process that loads it. Even then, each process may see the shared frames at a different address, so matching numbers still prove nothing.`,
    },
    recap: [
      md`A process owns an address space, handles and a security identity. Its threads share all three, which is why threads can race on a variable and separate processes can't.`,
      md`Each process has its own page table. The MMU uses it to turn a virtual page into a physical frame, and a page fault lets the kernel either fix the access or refuse it.`,
      md`A system call is the only way from user mode into the kernel, and that's where the kernel checks permissions.`,
      md`Before you believe a memory claim, ask which counter it came from: virtual size, private bytes or working set.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Picture two setups. In one, two threads in the same process write to a global variable. In the other, two processes created with \`fork()\` write to that variable, at the same virtual address. In which setup can one overwrite the other's value?`,
        answer: md`Only the two threads. Threads share one address space, so the same address leads to the same frame, and their writes collide. After \`fork()\`, the first write makes the kernel copy that page for whichever process wrote it. That's copy-on-write, and it means each process changes its own frame. The tempting wrong answer is "both, because the address is the same." But an address only has meaning inside one process's page table.`,
      },
      {
        kind: 'scenario',
        question: md`You change the SDK to reserve a 1 GiB address range at startup with \`MEM_RESERVE\`, and to commit small pieces as needed. A benchmark bot flags the PR as a memory regression because virtual size rose by 1 GiB. What do you check before accepting or rejecting that verdict?`,
        answer: md`Start by noticing that virtual size is the wrong counter here. Reserving only claims addresses. It commits nothing and uses no RAM. So compare private bytes and working set, under the same workload, before and after. If both are flat or lower, the change is fine and the bot is wrong. Don't fall back on working set alone, though. That's the nearest mistake: the OS can trim a working set at any time, so it can hide committed memory that will come back.`,
      },
      {
        kind: 'transfer',
        question: md`A teammate wants an SDK check to read an antivirus's "protection on" flag straight from the antivirus process's memory, at an address they found in a debugger. Why will this fail, and what kind of source should the check use instead?`,
        answer: md`It fails for three reasons. First, the address belongs to the antivirus process's address space. In the SDK's process the same number maps to something else, or to nothing. Second, reading another process's memory needs a system call such as \`ReadProcessMemory\`, and the kernel checks rights first. Many antimalware services run as protected processes, which even administrators can't open for reading. Third, the address moves. It changes between product versions, and it changes between runs because of **address space layout randomization** (ASLR). ASLR means the OS deliberately loads code at random addresses each time. So use a source the OS or the product publishes, such as the service state or Windows Security Center, the part of Windows that tracks registered security products. And retrying with admin rights, the obvious next idea, won't help either, because process protection still blocks it.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: User mode and kernel mode', url: 'https://learn.microsoft.com/en-us/windows-hardware/drivers/gettingstarted/user-mode-and-kernel-mode' },
      { title: 'Microsoft Learn: Virtual address space', url: 'https://learn.microsoft.com/en-us/windows/win32/memory/virtual-address-space' },
      { title: 'fork(2), Linux manual page', url: 'https://man7.org/linux/man-pages/man2/fork.2.html' },
    ],
  },

  'systems-windows': {
    minutes: 41,
    problem: md`A company network shouldn't let just any laptop in. So before a laptop may join, a NAC product checks it. **NAC** stands for network access control. A NAC product decides whether a device may join a network, and the check it runs first is called a **posture check**. A posture check looks at the device's security state.

On a Windows laptop, that check has to answer three questions. Is an antivirus installed? Is it running? Are its signatures up to date? **Signatures**, also called definitions, are the data files an antivirus uses to recognize malware. Old signatures miss new malware.

A coding agent drafts the check. Its code looks for the product's folder under \`C:\Program Files\` and returns "compliant" if the folder exists. Can you see the problem? Folders often survive an uninstall, and a folder says nothing about whether protection is on. To write a real check, you need to know where Windows keeps each fact, and who is allowed to read it.`,
    sections: [
      {
        title: 'The registry: where settings and install records live',
        body: md`Windows needs somewhere to keep settings, both its own and every installed program's. That place is the **registry**. The registry is a hierarchical database built into Windows, so you can think of it as a folder tree for settings.

Words you'll need:

- A **key** works like a folder. It can hold other keys, called subkeys, and values.
- A **value** is a named piece of data inside a key. Each value has a type, such as \`REG_SZ\` for text or \`REG_DWORD\` for a 32-bit number.
- A **hive** is a part of the registry stored in its own file on disk.

Two top-level keys matter most here. \`HKEY_LOCAL_MACHINE\`, shortened to \`HKLM\`, holds machine-wide settings. \`HKEY_CURRENT_USER\`, or \`HKCU\`, holds settings for the user the code is running as.

The hives tell you where those live on disk. \`HKLM\SOFTWARE\` lives in \`C:\Windows\System32\config\SOFTWARE\`, and each user's \`HKCU\` comes from \`NTUSER.DAT\` in their profile folder.

Here's a detail that catches people. "Current user" means the account the code runs as, which isn't always the person at the keyboard. A **service** is a background program, covered in the next section, and it runs under its own service account. So code running as a service sees that account's \`HKCU\`, not the signed-in person's.

So where does Windows record what's installed? Most installers write an **uninstall entry**. That's the data behind the list in Control Panel's Programs and Features. There are three common places to look:

\`\`\`powershell
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
  'HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\*' -ErrorAction SilentlyContinue |
  Where-Object DisplayName |
  Select-Object DisplayName, DisplayVersion, Publisher
\`\`\`

If PowerShell is new to you, here's how to read that pipeline:

- \`Get-ItemProperty\` reads the values stored in each registry key it is given. The commas pass it three paths at once, and \`HKLM:\` and \`HKCU:\` let PowerShell treat those parts of the registry like drives.
- \`*\` matches every subkey under each path.
- \`-ErrorAction SilentlyContinue\` skips a path that doesn't exist, instead of printing an error.
- \`|\` passes each result on to the next command.
- \`Where-Object DisplayName\` keeps only entries that have a name.
- \`Select-Object\` picks the columns to show.

Why three paths? The third covers programs installed for one user only. The second exists because of **registry redirection**, and this trips up almost everyone at first. 64-bit Windows still runs 32-bit programs, the kind built for older 32-bit processors. When a 32-bit program opens \`HKLM\SOFTWARE\`, Windows silently sends it to \`HKLM\SOFTWARE\WOW6432Node\` instead. The program never knows. So a 32-bit tool that reads only the normal path sees only 32-bit installs.

C++ code chooses a view on purpose. \`RegOpenKeyExW\` is the Windows function that opens a registry key, and you pass it \`KEY_WOW64_64KEY\` or \`KEY_WOW64_32KEY\` to say which view you want. \`reg.exe\` has the switches \`/reg:64\` and \`/reg:32\` for the same job. If you've written C#, .NET's registry class makes the same choice with \`RegistryKey.OpenBaseKey(RegistryHive.LocalMachine, RegistryView.Registry64)\`, or \`RegistryView.Registry32\` for the other view.`,
      },
      {
        title: 'Services: is it running?',
        body: md`An antivirus can't wait for someone to open it. It has to start at boot and keep running. On Windows, that kind of program is a **service**. Windows runs services in the background, often from boot and without anyone signed in.

The **Service Control Manager** (SCM) is the part of Windows that starts, stops and tracks services. Each service has:

- a short name, such as \`WinDefend\` for Microsoft Defender Antivirus;
- a current state, such as \`RUNNING\` or \`STOPPED\`;
- a start type, such as automatic, manual or disabled.

Its configuration is stored under \`HKLM\SYSTEM\CurrentControlSet\Services\<name>\`.

\`\`\`powershell
sc.exe query WinDefend      # current state
sc.exe qc WinDefend         # configuration, including the start type
Get-Service WinDefend | Select-Object Status, StartType
\`\`\`

Notice the \`.exe\` in \`sc.exe\`, and type it every time. In Windows PowerShell 5.1, plain \`sc\` is an **alias** for \`Set-Content\`. An alias is a built-in short name for another command, and \`Set-Content\` writes files. So \`sc query\` quietly does something completely different.

In C++ the same question goes through the SCM API, in three calls:

1. \`OpenSCManagerW\` connects to the Service Control Manager.
2. \`OpenServiceW\` opens the service, asking for \`SERVICE_QUERY_STATUS\` access.
3. \`QueryServiceStatusEx\` fills in the status, and you compare \`dwCurrentState\` with \`SERVICE_RUNNING\`.

In C#, the \`ServiceController\` class wraps the same calls: \`new ServiceController("WinDefend").Status == ServiceControllerStatus.Running\`. On modern .NET you add it as the \`System.ServiceProcess.ServiceController\` package from NuGet. NuGet is .NET's library download service.

Here's the catch. A running service proves only that the process is alive. **Real-time protection** is the part of an antivirus that checks each file as it's opened, rather than waiting for a scan. It can be switched off while the service keeps running.`,
      },
      {
        title: 'WMI and Security Center: what Windows knows about security products',
        body: md`So where does Windows keep facts about security products? Two layers matter: a general query system called WMI, and Security Center, which publishes its data through WMI.

**WMI** stands for Windows Management Instrumentation. It's Windows' built-in system for querying management data, so you can think of it as a database you can query for facts about the machine. Its vocabulary maps neatly onto a database:

- A **namespace** works like a folder that groups related data.
- A **class** works like a table definition.
- An **instance** is one row.
- A **provider** is the component that owns a kind of data and fills in the instances when you ask.

WMI implements a standard called CIM, the Common Information Model. That's why the PowerShell command is \`Get-CimInstance\`.

One class to avoid for listing software is \`Win32_Product\`. Microsoft documents that querying it is slow and makes Windows Installer run a consistency check on every installed package. It also only covers MSI installs. MSI is the Windows Installer package format, and plenty of software doesn't use it.

**Windows Security Center** is the component behind the Windows Security app. Antivirus and firewall products register with it. On client editions such as Windows 10 and 11, it exposes registered products in the namespace \`root\SecurityCenter2\`, with the classes \`AntiVirusProduct\`, \`AntiSpywareProduct\` and \`FirewallProduct\`. Windows Server doesn't have it at all, and that will matter later.

\`\`\`powershell
Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct |
  Select-Object displayName, productState, timestamp
\`\`\`

From C#, the \`System.Management\` package runs the same query: \`new ManagementObjectSearcher(@"root\SecurityCenter2", "SELECT displayName, productState FROM AntiVirusProduct")\`, then loop over \`searcher.Get()\`.

Now look at \`productState\`. It's a number whose bits encode whether the product is on and whether its signatures are current. That sounds perfect, but here's the catch: Microsoft does not document that bit layout for this class. The decoding tables you'll find online are reverse-engineered. For C++ code, Microsoft does document a Security Center API, the \`IWSCProductList\` and \`IWscProduct\` interfaces, which reports product state and signature status as named values.

For Microsoft Defender itself, the Defender PowerShell module gives you direct fields:

\`\`\`powershell
Get-MpComputerStatus | Select-Object AMRunningMode, RealTimeProtectionEnabled,
  AntivirusSignatureLastUpdated, AntivirusSignatureAge
\`\`\`

Pay attention to \`AMRunningMode\`. When another antivirus is active, Defender usually steps back into passive mode or turns off. So "Defender is off" does not mean "no protection".

Third-party products are harder. They keep their signature dates in their own files and keys, and the locations differ product by product and version by version. Keeping track of them is the work an SDK such as OESIS does for its integrators, and OPSWAT says OESIS supports thousands of applications. An **integrator** is a company that builds the SDK into its own product.`,
      },
      {
        title: 'Privileges: who may read what',
        body: md`Even a correct check fails if it isn't allowed to look. So who decides what a program may read?

When you sign in, Windows builds an **access token**. The token records your user account, your groups and your privileges. Every process you start carries a copy, and Windows compares it with an object's permissions each time the process opens something.

Being an administrator isn't as simple as it sounds. Windows has a safety feature called **UAC**, short for User Account Control. UAC keeps admin rights switched off until a program really needs them. So even an administrator's programs start with a filtered token. That token is a copy with the admin rights removed.

To get the full token, you choose "Run as administrator". Windows shows a consent prompt, then starts the program with the full token. A program running with the full token is called **elevated**. You can check which one you have:

\`\`\`powershell
whoami /groups | findstr Mandatory    # findstr keeps lines containing the text; "High Mandatory Level" = elevated, "Medium" = not
\`\`\`

As a rough guide, reading most of \`HKLM\` and querying a service's state work without elevation. Writing to \`HKLM\`, starting or stopping services, and some security queries need it. \`manage-bde -status\`, which reports BitLocker disk encryption, is one example. The exact answer depends on each object's permissions, so test it rather than guess.

Why does this matter for the SDK? It runs with whatever token the integrator's process has. Sometimes that's elevated, often it isn't. So each check must work, or fail clearly, in both cases.`,
      },
    ],
    example: {
      title: 'Installed, running and up to date: Microsoft Defender',
      steps: [
        md`**Installed?** \`Get-CimInstance -Namespace root/SecurityCenter2 -ClassName AntiVirusProduct\` returns one instance whose \`displayName\` is "Windows Defender". That's the older name Security Center still reports for Microsoft Defender Antivirus. So Security Center knows about the product. On Windows Server this namespace doesn't exist, so the code must fall back to product-specific checks and say that it did.`,
        md`**Running?** \`sc.exe query WinDefend\` shows \`STATE : 4 RUNNING\`. That only proves the service is alive, so you also ask Defender itself. \`Get-MpComputerStatus\` shows \`AMRunningMode : Normal\` and \`RealTimeProtectionEnabled : True\`. The service is alive, and protection is on.`,
        md`**Up to date?** \`AntivirusSignatureLastUpdated\` is ten days ago, and \`AntivirusSignatureAge\` is 10. The policy allows at most 7 days, the same rule the testing lessons used. So this fact fails.`,
        md`**Decision:** installed yes, running yes, up to date no. The device is not compliant. Now remediation runs. **Remediation** is the automatic fix step. Here it runs \`Update-MpSignature\`, the Defender command that downloads the latest signatures, and then repeats all three checks.`,
      ],
      result: md`After the update, \`AntivirusSignatureAge\` is 0, and the device passes.

Compare a close alternative: checking only \`Get-Service WinDefend\`. It reports \`Running\`, so it would have let the device in with ten-day-old signatures. The folder check from the problem fails in a different way. A folder left behind after an uninstall still says "installed".`,
    },
    agentMistake: md`Here's what to look for when you review an agent's Windows code or scripts:

- **\`sc query WinDefend\` inside a PowerShell script.** In Windows PowerShell 5.1 this runs \`Set-Content\`. It creates a file named \`query\` containing the text \`WinDefend\`, and reports no error.
- **Reading only one uninstall path.** A 32-bit test tool gets redirected to \`WOW6432Node\` and misses 64-bit products. Or the code skips \`HKCU\` and misses per-user installs.
- **Querying \`Win32_Product\`** to list software.
- **Decoding \`productState\` with a table from a blog post**, as if Microsoft had documented it.
- **\`catch (...) { return false; }\` around a query.** In C++, \`catch (...)\` catches every exception. So this turns "access denied" or "namespace missing" into "no antivirus". The result needs a third value, unknown, with a reason.

The last one is the easiest to miss, because it looks like careful error handling.`,
    verify: md`- **Keep a snapshot for each case.** A **virtual machine** (VM) is a whole computer simulated in software. A **snapshot** is a saved state of a VM that you can restore. Keep snapshots for: product on, real-time protection off, signatures stale, uninstalled with leftover folders, and two antivirus products at once. Compare your detection with what the Windows Security app shows.
- **Run every check elevated and not elevated**, and confirm which one you're in with \`whoami /groups | findstr Mandatory\`.
- **Add a Windows Server image**, where \`root\SecurityCenter2\` is missing, and expect "source unavailable" rather than "no antivirus". An **image** is a saved VM setup, such as Windows 11 on an x64 processor.
- **Compare registry reads** with \`reg query <key> /reg:64\` and \`/reg:32\`.`,
    misconception: {
      claim: 'If the antivirus service is running, the device is protected.',
      correction: md`A running service shows only that the process is alive. Real-time protection can be off, signatures can be weeks old, and a license can have expired, all while the service runs. Installed, running and up to date are three separate facts. They come from different sources, and a posture check needs each one.`,
    },
    recap: [
      md`Uninstall entries live in three registry places. A 32-bit process sees a redirected view unless it asks for the 64-bit one.`,
      md`The SCM tells you whether a service runs. Whether protection is on and current comes from Security Center (through WMI, on client Windows) or from product sources such as \`Get-MpComputerStatus\`.`,
      md`The SDK inherits the integrator's token. So test each check elevated and not elevated, and report unknown separately from no.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`A 32-bit test tool on 64-bit Windows reads \`HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\` and misses a product that Control Panel shows. What is the most likely cause?`,
        answer: md`Registry redirection. The 32-bit tool was silently sent to \`HKLM\SOFTWARE\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\`, so it saw only 32-bit installs. Open the key with \`KEY_WOW64_64KEY\`, or use \`reg query ... /reg:64\`, and read both views. You might suspect permissions instead. But standard users can normally read these keys, and a permission problem would produce an error, not a shorter list.`,
      },
      {
        kind: 'scenario',
        question: md`Your antivirus detection uses \`root\SecurityCenter2\` and passes on every Windows 11 test VM. A customer reports that it finds nothing on Windows Server 2022. What happened, and what should the code and the test matrix do?`,
        answer: md`Security Center's WMI namespace exists only on client editions. On Windows Server the query fails or returns nothing, because there's nothing there to ask. So the code should treat a missing namespace as "this source is unavailable" and fall back to product-specific checks, such as \`Get-MpComputerStatus\` and the \`WinDefend\` service for Defender. It must never report "no antivirus" from a missing source. Then add Server images to the test matrix. You might be tempted to repair WMI. Don't: nothing is broken, because the namespace was never there.`,
      },
      {
        kind: 'transfer',
        question: md`You need a check that reports whether BitLocker protects drive C:. Your test passes in CI. CI, short for continuous integration, is the system that builds and tests every change, and your CI runner is elevated. What must you add before you trust the check?`,
        answer: md`Run the same check from a process that isn't elevated. \`manage-bde -status\` and similar BitLocker queries need elevation, so inside a customer's standard-user app the call fails with access denied. The check must then return unknown with that reason, because reporting "not encrypted" would be false. So the test suite should run once elevated and once not. The tempting shortcut is to require the whole app to run elevated. It's wrong: the SDK can't choose the integrator's privileges, and elevating everything means any bug runs with full rights.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Get-MpComputerStatus', url: 'https://learn.microsoft.com/en-us/powershell/module/defender/get-mpcomputerstatus' },
      { title: 'Microsoft Learn: Registry redirector', url: 'https://learn.microsoft.com/en-us/windows/win32/winprog64/registry-redirector' },
      { title: 'Microsoft Learn: sc.exe query', url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/sc-query' },
    ],
  },

  'systems-unix': {
    minutes: 34,
    problem: md`The same posture check now has to run on a MacBook and an Ubuntu laptop. A posture check looks at a device's security state before the device may join a network. But neither machine has a registry or a Service Control Manager, so none of the Windows answers carry over.

An agent ports the Windows code anyway. To decide whether ClamAV, an open-source antivirus, is running, it uses \`ps aux | grep clamd\`. That lists every process and keeps the lines that mention \`clamd\`. Here's the catch: the \`grep clamd\` command is itself a process, and its own command line contains \`clamd\`. So the check says "running" even when ClamAV's background process is stopped.`,
    sections: [
      {
        title: 'macOS: launchd and property lists',
        body: md`Let's start with the Mac. Who starts background programs there, and how do you ask whether one is running?

Every process has a number that identifies it, called its **process ID**, or PID. On macOS, **launchd** is the first process the system starts, so its PID is 1. It starts and supervises background jobs, and it runs two kinds:

- A **daemon** runs system-wide, usually as root, whether or not anyone is signed in. On macOS and Linux, **root** is the all-powerful administrator account.
- A launchd **agent** runs inside one user's login session, as that user. This kind of agent has nothing to do with AI agents. It's simply Apple's name for a per-user background job.

How does launchd know what to run? Each job is described by a **property list**, or plist. A plist is Apple's file format for structured key-value data. It can be stored as XML, which is plain text made of nested tags, or in a compact binary form. launchd reads job plists from these folders:

| Folder | Holds |
|---|---|
| \`/System/Library/LaunchDaemons\` | Apple's own daemons |
| \`/Library/LaunchDaemons\` | Third-party daemons, such as a security product's |
| \`/Library/LaunchAgents\` and \`~/Library/LaunchAgents\` | Agents for every user, or for one user |

The \`~\` means the user's home folder. Here's what a daemon's plist looks like:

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

Two keys do most of the work. \`Label\` is the job's unique name. \`KeepAlive\` asks launchd to restart the program if it exits, which is what you want for an antivirus.

To inspect a job from the terminal:

\`\`\`bash
plutil -p /Library/LaunchDaemons/com.example.scanner.plist   # print a plist readably
launchctl list | grep com.example.scanner                     # columns: PID, last exit status, label
sudo launchctl print system/com.example.scanner               # details; look for "state = running"
\`\`\`

Read \`launchctl list\` carefully. In its output, a PID of \`-\` means the job is loaded but no process is running. Listed is not the same as running.

What about installed software? Most Mac apps are **app bundles**. An app bundle is a folder ending in \`.app\`, under \`/Applications\` or \`~/Applications\`, that the Mac shows as a single app. Each one has \`Contents/Info.plist\` with keys such as \`CFBundleIdentifier\` and \`CFBundleShortVersionString\`. Software installed from \`.pkg\` installers also leaves receipts, and \`pkgutil --pkgs\` lists them.

Built-in security settings have their own tools. \`fdesetup status\` reports FileVault, the Mac's disk encryption. \`/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate\` reports whether the application firewall is on.`,
      },
      {
        title: 'Linux: systemd and package managers',
        body: md`Linux has the same job to fill, with a different tool. A **distribution** is a complete Linux system put together by one group, such as Ubuntu, Debian, Fedora or Red Hat Enterprise Linux (RHEL). Most mainstream distributions, including those four, run **systemd** as process ID 1.

systemd starts and supervises services. Each service is described by a **unit** file. A service unit such as \`clamav-daemon.service\` says which program to run and when. Packages install units into \`/usr/lib/systemd/system\` (on some distributions \`/lib/systemd/system\`), and administrators override them in \`/etc/systemd/system\`.

\`\`\`bash
systemctl is-active clamav-daemon      # prints "active" and exits 0 only when it is running
systemctl is-enabled clamav-daemon     # will it start at boot?
systemctl show -p ActiveState,SubState clamav-daemon   # stable key=value output for scripts
journalctl -u clamav-daemon --since today              # this service's log
\`\`\`

Why not just use \`systemctl status\`? It's written for humans, and its layout can change between versions. Scripts should use \`is-active\` or \`show\`, whose output is meant to be parsed.

Now, what's installed? On Linux the answer usually comes from a **package manager**. A package manager installs software from online repositories and records what it installed in a local database.

On Debian and Ubuntu you install software with \`apt\`, and \`apt\` hands the real work to a lower-level tool, \`dpkg\`, which keeps the database. Fedora and RHEL pair \`dnf\` with \`rpm\` in the same way. To check what's installed, you ask the lower-level tool.

\`\`\`bash
dpkg-query -W -f='\${Status} \${Version}\n' clamav     # Debian, Ubuntu
rpm -q clamav                                         # Fedora, RHEL
\`\`\`

Here's the limit. The database only knows what the package manager installed. Snap and Flatpak are app formats that bundle their own dependencies and keep their own records. A vendor might also ship a compressed archive that gets unpacked into \`/opt\`. Software that arrives either way is invisible to \`dpkg\` and \`rpm\`.

Security settings are spread out too. Disk encryption on Linux is usually LUKS, short for Linux Unified Key Setup, and \`lsblk -f\` shows encrypted partitions with the type \`crypto_LUKS\`. Firewall status depends on which tool is in use: \`sudo ufw status\`, \`sudo firewall-cmd --state\` or \`sudo nft list ruleset\`. The \`sudo\` in front runs each command as root.`,
      },
      {
        title: 'One question, three operating systems',
        body: md`Put the three systems side by side and the pattern is clear. Every question has an answer on every OS, but never the same answer.

| Question | Windows | macOS | Linux |
|---|---|---|---|
| Who runs background programs? | Service Control Manager | launchd | systemd (most distributions) |
| Where is a job defined? | \`HKLM\SYSTEM\CurrentControlSet\Services\` | plist in \`/Library/LaunchDaemons\` | unit file in \`/etc/systemd/system\` or \`/usr/lib/systemd/system\` |
| Is it running? | \`sc.exe query <name>\` | \`launchctl print system/<label>\` | \`systemctl is-active <unit>\` |
| What is installed? | Uninstall registry entries | App bundles and \`pkgutil --pkgs\` | \`dpkg-query\` or \`rpm -q\` |
| Disk encryption | BitLocker | FileVault (\`fdesetup status\`) | LUKS (\`lsblk -f\`) |

In a cross-platform C++ SDK, this table turns into code. You declare one function in a header, for example \`ServiceState QueryService(const std::string& name)\`, and write three versions of it: one for Windows, one for macOS and one for Linux. The build compiles only the version for the platform it is building, using \`#ifdef _WIN32\` or one source file per OS, as in the build lesson. Code that calls the function never knows which version it got.

The function needs four results, not two:

- running;
- stopped;
- not found;
- unknown, with a reason such as permission denied or no service manager.

And each version needs tests on its own platform. Passing tests on the other two operating systems prove nothing about it.`,
      },
    ],
    example: {
      title: 'Checking ClamAV on Ubuntu',
      steps: [
        md`**Installed?** \`dpkg-query -W -f='\${Status} \${Version}\n' clamav-daemon\` prints \`install ok installed\` followed by a version. The package is present.`,
        md`**Running?** \`systemctl is-active clamav-daemon\` prints \`inactive\` and exits with a non-zero code, which tells a script that the answer is no. The daemon is stopped.`,
        md`**Up to date?** \`clamscan --version\` prints a line such as \`ClamAV 1.0.7/27450/Tue Nov  3 08:20:01 2026\`. The middle number is the signature database version, and the date is when that database was built. Checked on November 4, the signatures are one day old.`,
        md`**Decision:** installed and current, but not running. The device fails a rule that requires active protection.`,
      ],
      result: md`The check reports "stopped". Then remediation runs. **Remediation** is the automatic fix step, and here it runs \`sudo systemctl start clamav-daemon\` and checks again.

Now compare the agent's version. \`ps aux | grep clamd\` is the close alternative that fails: it matched its own \`grep\` process and said "running". If you really must look at processes, \`pgrep -x clamd\` matches the exact process name and never reports itself. Asking systemd is still better, because systemd also knows when a start failed.`,
    },
    agentMistake: md`These are the mistakes to catch when an agent ports Windows checks to macOS or Linux:

- **\`ps aux | grep name\` as a running check.** It matches the \`grep\` process itself, and partial names match other programs.
- **Treating every label in \`launchctl list\` as running**, ignoring a \`-\` in the PID column.
- **Parsing \`systemctl status\` text**, which changes between versions, instead of using \`systemctl is-active\` or \`systemctl show\`.
- **\`apt list --installed\` in a script.** apt itself warns that it has no stable command-line interface for scripts. \`dpkg-query\` does.
- **Looking in only one place**, such as only \`/Applications\` or only \`dpkg\`, and reporting "not installed" when the software came from somewhere else.
- **Assuming systemd exists.** Some distributions use a different service manager, and minimal containers often have none at all. A **container** is a stripped-down, isolated Linux environment for running one program.`,
    verify: md`- **Flip the state and watch the check follow.** On each OS image, stop the service and confirm the check changes to stopped. Then start it and confirm it changes back. On Linux use \`sudo systemctl stop clamav-daemon\` and \`start\`. On macOS use \`sudo launchctl bootout system/<label>\` and \`sudo launchctl bootstrap system /Library/LaunchDaemons/<file>.plist\`.
- **Cover both Linux families.** Run the same checks on a Debian-family image and an RPM-family image.
- **Compare with the system's own tools**: \`systemctl show\`, \`launchctl print\`, \`dpkg-query\` and \`pkgutil --pkgs\`.`,
    misconception: {
      claim: 'Linux and macOS are both Unix-like, so the same commands work on both.',
      correction: md`They do share the basics: \`ls\`, \`ps\`, file permissions and the idea of a daemon. But the parts a posture check needs are different. Services are run by launchd on a Mac and by systemd on most Linux systems. Installs are recorded as bundles and receipts on a Mac, and in \`dpkg\` or \`rpm\` on Linux. Security tools differ too, such as FileVault against LUKS. And Linux also varies between distributions. So each platform needs its own implementation and its own tests.`,
    },
    recap: [
      md`macOS: launchd runs daemons and agents described by plists. \`launchctl print\`, or a PID in \`launchctl list\`, tells you whether a job is running.`,
      md`Linux: systemd runs units. \`systemctl is-active\` and \`systemctl show\` are the script-friendly checks, and \`dpkg-query\` or \`rpm -q\` read the package database.`,
      md`A cross-platform check needs one shared function declaration, one version per OS, a result for unknown, and tests on every OS.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`\`launchctl list\` prints \`-   0   com.example.scanner\`. Is the scanner running?`,
        answer: md`No. The first column is the PID, and \`-\` means launchd has the job loaded but no process is running. The \`0\` is the last exit status, so the program last exited cleanly. It's easy to read "listed" as "running", and that's exactly the mistake to avoid.`,
      },
      {
        kind: 'scenario',
        question: md`Your Linux antivirus check uses \`dpkg-query\` and works on every Ubuntu VM. A customer on Fedora reports "antivirus not installed", but it is installed. Why, and what should the check do?`,
        answer: md`Fedora uses \`rpm\`, not \`dpkg\`. So on Fedora \`dpkg-query\` is missing or its database is empty, and the check hears "nothing installed". The check should find out which package manager the system uses, or try both. If no known source can answer, it should return unknown instead of "not installed". Then add a Fedora or RHEL image to the test matrix. A natural first guess is that the package is broken. It isn't. The check asked the wrong database.`,
      },
      {
        kind: 'transfer',
        question: md`Design \`IsServiceRunning(name)\` for an SDK that ships on Windows, macOS and Linux. What does each implementation ask, and what result besides yes and no must it be able to return?`,
        answer: md`Each implementation asks its own OS's service manager. Windows asks the Service Control Manager, through \`QueryServiceStatusEx\`. macOS asks launchd about the job, the information \`launchctl print\` shows. Linux asks systemd, the information \`systemctl is-active\` or \`systemctl show\` reports. Each must also be able to return unknown, with a reason such as permission denied, no service manager or a timeout. That lets the policy engine decide what unknown means. The **policy engine** is the server that decides access. Why not just scan the process list on every OS? It's the simplest design, and it's wrong. Names match partially, a process can exist while the service manager records a failure, and a process name is easy to fake.`,
      },
    ],
    sources: [
      { title: 'Apple Developer: Creating Launch Daemons and Agents', url: 'https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/CreatingLaunchdJobs.html' },
      { title: 'systemctl(1), Linux manual page', url: 'https://man7.org/linux/man-pages/man1/systemctl.1.html' },
      { title: 'dpkg-query(1), Linux manual page', url: 'https://man7.org/linux/man-pages/man1/dpkg-query.1.html' },
    ],
  },

  'systems-permissions': {
    minutes: 34,
    problem: md`Your team has a test for "is the system disk encrypted?", and it passes on every CI machine. CI, short for continuous integration, is the system that builds and tests every change.

Then a customer reports a problem. Their VPN client, running as a normal user, says "not encrypted" on a laptop that is encrypted, and the laptop gets blocked from the network. What went wrong? The CI runner ran as administrator. On the customer's laptop, the operating system refused the SDK's query, and the code quietly turned "access denied" into "no".`,
    sections: [
      {
        title: 'Unix permission bits',
        body: md`Before you can test permissions, you need to read them. Let's start with Linux and macOS, where the model is small enough to hold in your head.

A **file system** is the part of the OS that stores files and folders on disk. It also records who owns each one and who may use it. Common examples are NTFS on Windows, APFS on macOS and ext4 on many Linux systems.

On Linux and macOS, every file has an owner, which is a user, and a group. On top of that it has nine **permission bits**: read, write and execute, given separately to the owner, to the group, and to everyone else.

\`\`\`bash
$ ls -l /var/lib/example-av/status.json
-rw-r----- 1 root exampleav 512 Nov  4 09:12 /var/lib/example-av/status.json
\`\`\`

Here's how to read that line:

1. Skip the first character. \`-\` means a regular file.
2. Read the rest in groups of three. \`rw-\`: the owner, \`root\`, may read and write.
3. \`r--\`: members of the group \`exampleav\` may read.
4. \`---\`: everyone else may do nothing.

In numbers, read is 4, write is 2 and execute is 1, and you add them up for each group. So this file has mode \`640\`: 6 for the owner, 4 for the group, 0 for everyone else. You set it with \`chmod 640\`, and you set the owner and group with \`chown root:exampleav\`. To see your own user and groups, run \`id\`.

Directories use the same bits with slightly different meanings. Read lets you list the names inside. Write lets you create and delete entries. Execute lets you pass through the directory to something inside it. So to open \`/a/b/file\`, you need execute on \`/a\` and on \`/a/b\`, and read on \`file\`.

Then there's **root**, the user with ID 0. The **kernel** is the core of the OS, and it lets root skip most file permission checks. A few protections still apply even to root. On Linux, security modules such as SELinux and AppArmor can still refuse. On macOS, privacy controls block some folders until the user grants an app Full Disk Access.

A program asks the kernel to open a file through a **system call**. When the permission check fails, that call returns the error \`EACCES\`, which prints as "Permission denied".`,
      },
      {
        title: 'Windows access control lists',
        body: md`Windows takes a richer approach. Instead of nine bits, every file, folder, registry key, service and process carries a list of rules, and each rule says who may do what.

Each rule is an **ACE**, short for access control entry. An ACE names a user or group, says allow or deny, and lists rights such as read, write or full control.

The whole list is the **ACL**, short for access control list. Microsoft's documentation calls the list that decides access the DACL, so read that name as this same list.

An ACE doesn't store a name like "Administrators", because names can be changed. It stores a **SID**, short for security identifier. A SID is a unique ID for one user or group. For example, \`S-1-5-32-544\` is the built-in Administrators group.

So how does Windows decide? Every process carries an **access token**. The token records the process's user account and groups. When a process opens an object and asks for certain rights, Windows compares the SIDs in that token with the ACEs. If no entry grants every requested right, the open fails with \`ERROR_ACCESS_DENIED\` (error 5).

Where do the entries come from? New files usually inherit entries from their parent folder. So a folder's ACL quietly shapes everything created inside it. An **explicit** entry is one set on the object itself, rather than inherited from its folder.

Order matters too. In the standard order, explicit deny entries come first, so an explicit deny for a right beats any allow for it.

\`\`\`powershell
icacls "C:\ProgramData\ExampleVendor"
\`\`\`

\`\`\`text
C:\ProgramData\ExampleVendor NT AUTHORITY\SYSTEM:(OI)(CI)(F)
                             BUILTIN\Administrators:(OI)(CI)(F)
                             BUILTIN\Users:(OI)(CI)(RX)
\`\`\`

Read the short codes like this. \`F\` is full control, and \`RX\` is read and execute. \`(OI)(CI)\` means files and subfolders inherit the entry. So standard users can read here but can't write.

\`Get-Acl\` shows the same information as a PowerShell object. It works on registry keys too, which have ACLs of their own.`,
      },
      {
        title: 'Why admin or root matters for an SDK',
        body: md`Here's why all this matters at OPSWAT. The SDK is a library, so it has no identity of its own. It runs with the identity of whatever process loads it, inside the integrator's product. The **integrator** is the company that builds the SDK into its own product.

That identity can vary within one product. A VPN client's window may run as the signed-in standard user, while its background service runs as \`LocalSystem\` or as root. \`LocalSystem\` is Windows' most privileged built-in account, and it shows up as SYSTEM in permission lists. So the same check can get different answers in each process.

Three rules follow.

1. **Return three values.** A check answers yes, no or unknown, and unknown carries a reason such as access denied. Never fold access denied into no.
2. **Ask for the least privilege that works.** Give each check the smallest set of rights that lets it do its job. **Elevation** means running with full administrator or root rights. Document which checks need it, so the integrator can run those in its privileged service and the rest anywhere.
3. **Protect privileged code from normal users.** A **DLL** is a Windows library file that a program loads while it runs. Suppose a SYSTEM or root process loads a DLL, a script or a config file from a folder that normal users can write to. Then a normal user can plant a file there and have it run with full rights. This is **privilege escalation**. So check the ACLs and permission bits on every folder the product installs into or reads from.

Here's rule 1 in C++. Notice which errors become \`No\` and which become \`Unknown\`:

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
\`\`\`

You don't need to memorize these Windows calls, but you should be able to read them. Line by line:

1. \`CreateFileW\` opens a file, despite its name. The \`W\` means it takes a wide-character path, \`const wchar_t*\`, which is how Windows passes Unicode text. \`GENERIC_READ\` asks for read access, and \`OPEN_EXISTING\` means "fail if the file isn't there" instead of creating it. You can ignore the other arguments here.
2. It returns a \`HANDLE\`, the Windows handle from the memory lesson. If the open fails, it returns \`INVALID_HANDLE_VALUE\` instead.
3. If the open works, the function closes the handle at once with \`CloseHandle\`, because it only wanted to know whether the file could be opened.
4. If the open fails, \`GetLastError()\` returns the error code of the call that just failed. \`DWORD\` is Windows' name for a 32-bit unsigned integer, and the function writes the code through the \`error\` pointer, so the caller can report the reason.
5. Only "file not found" and "path not found" become \`No\`. Every other error, \`ERROR_ACCESS_DENIED\` included, becomes \`Unknown\`.`,
      },
    ],
    example: {
      title: 'The encryption check that only passed as admin',
      steps: [
        md`CI runs the test suite on an elevated runner. \`manage-bde -status C:\` reports \`Protection Status: Protection On\`, and the test passes. Nothing looks wrong yet.`,
        md`On the customer's laptop, the VPN client's window runs as a standard user. The same query fails with access denied. The agent-written code had wrapped it in \`catch (...) { return false; }\`, which catches every exception and returns false. So the posture report said "not encrypted". A **posture report** is the summary of the device's security state. The server that decides access is called the **policy engine**, and it read the report and blocked the laptop.`,
        md`The fix has three parts. The check now returns \`Unknown\` with the reason "access denied". The VPN vendor moves this one check into its background service, which runs as \`LocalSystem\`. And CI now runs the suite twice, once elevated and once as a standard user.`,
      ],
      result: md`In the standard-user run, the check reports unknown with its reason. Through the service, it reports encrypted, so the laptop connects.

The close alternative was to make the whole VPN client run elevated. The test would pass. But every user would see a UAC prompt, which is the Windows dialog that asks before a program gets admin rights. And any bug in the client would run with full rights, which few integrators accept.`,
    },
    agentMistake: md`Agents tend to make permission errors disappear instead of handling them. Watch for these:

- \`catch (...) { return false; }\` in C++, or \`except Exception: return False\` in Python, around an OS query.
- "Fixing" a failing test by widening permissions: \`chmod 777\`, which lets everyone read, write and execute, or \`icacls <folder> /grant Everyone:F\` in an installer.
- Running the whole test suite as root with \`sudo\`, or as administrator, so the errors stop.

Each one hides a real difference between what CI sees and what a customer sees. So in review, ask two questions: what does this code return when access is denied, and which user did the test run as?`,
    verify: md`- **Run the suite twice**, once as a standard user and once as admin or root. Confirm which one you're in with \`whoami /groups | findstr Mandatory\` on Windows, and \`id -u\` on Linux and macOS. An \`id -u\` of 0 means root.
- **Add a negative test.** A negative test checks that the code handles a failure correctly. Remove access on purpose and expect \`Unknown\`. On Linux, \`chmod 000\` on a temporary file only causes a failure when the test does not run as root.
- **Inspect install and data folders.** Use \`icacls\` on Windows. On Linux and macOS, \`find /opt/example-av -perm -0002\` lists anything every user can write.`,
    misconception: {
      claim: 'If my test passes as administrator, it will pass for the customer.',
      correction: md`Administrators and root skip many permission checks, so an elevated test never even reaches the access-denied path. Customers run the SDK inside apps that are often not elevated. A check is tested only when it has run with the same privileges the customer's process will have, including a run where access is refused.`,
    },
    recap: [
      md`Unix uses owner, group and other bits, and root skips most checks. Windows uses ACLs of allow and deny entries, checked against the process's access token.`,
      md`The SDK inherits its host process's identity, so the same check can be allowed in one process and refused in another.`,
      md`Return yes, no or unknown with a reason. Test as both admin and standard user, and never widen permissions to make a test pass.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`\`ls -l\` shows \`-rw-r----- 1 root exampleav ... status.json\`. Can a process running as user \`alice\`, who is not in group \`exampleav\`, read it? Can root?`,
        answer: md`Alice can't. The last three characters, \`---\`, are the permissions for everyone outside the owner and the group, and that's where alice falls. Root can, because the kernel lets root skip ordinary permission checks. The tempting wrong reading is that alice can read because an \`r\` appears in the string. But those \`r\`s belong to the owner and the group.`,
      },
      {
        kind: 'scenario',
        question: md`A test fails with "cannot write log to \`C:\ProgramData\ExampleVendor\logs\`". An agent fixes it by adding \`icacls ... /grant Everyone:F\` to the installer. The product's SYSTEM service also reads files from that folder. What is wrong, and what is a better fix?`,
        answer: md`Full control for Everyone means any user can replace files, or plant new ones, in a folder that a SYSTEM service reads from. That lets a normal user run code with full rights, which is privilege escalation. A better fix writes test logs where the test's user can already write, such as the test's temporary folder. Or it grants write access only to the one service account that needs it. And granting \`Users:(M)\` instead looks like a compromise, but it isn't one. Modify rights still let every user change what the service reads.`,
      },
      {
        kind: 'transfer',
        question: md`On Linux the SDK reads \`/var/lib/example-av/status.json\` to learn the signature age. It works as root and fails with \`EACCES\` as a normal user. What should the function return, and how do you test both paths if your CI runner is root?`,
        answer: md`Return unknown with the reason "permission denied". "Signatures out of date" and "not installed" would both be false answers. To test it, create a temporary file, \`chmod 000\` it, and run that test job as a normal user. Here's the trap in this question: as root, \`chmod 000\` changes nothing, because root skips the check. So a test run only as root would pass without ever reaching the error path.`,
      },
    ],
    sources: [
      { title: 'Microsoft Learn: Access control lists', url: 'https://learn.microsoft.com/en-us/windows/win32/secauthz/access-control-lists' },
      { title: 'Microsoft Learn: icacls', url: 'https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/icacls' },
      { title: 'path_resolution(7), Linux manual page', url: 'https://man7.org/linux/man-pages/man7/path_resolution.7.html' },
    ],
  },

  'systems-network': {
    minutes: 34,
    problem: md`**VPN** stands for virtual private network. A VPN client creates an encrypted tunnel from a laptop into a company network. Before it opens the tunnel, the client uses the SDK to build a posture report and sends it to the vendor's policy server. A **posture report** is a summary of the device's security state.

In your test lab, the upload fails with "connection error" on one Ubuntu VM only. A **VM**, or virtual machine, is a whole computer simulated in software.

That one message could hide four different failures. The name of the server may not have turned into an address. The connection may not have opened. The check of the server's identity may have failed. Or the server may have answered with an error. Each has a different fix, and each happens at a different layer of the network. This lesson takes the layers one at a time, from the bottom up, and shows you how to test each.`,
    sections: [
      {
        title: 'Addresses, ports, TCP and UDP',
        body: md`Let's start at the bottom. Two numbers get a message to the right program on the right machine:

- An **IP address** identifies a machine on a network.
- A **port** is a number from 0 to 65535 that identifies one program on that machine. HTTPS servers usually listen on port 443.

Data crosses the network in chunks, and each chunk is a **packet**.

Packets can get lost, or arrive out of order. So how does a program get a clean stream of bytes? **TCP**, the Transmission Control Protocol, handles that. It sets up a connection before any data moves, then delivers a reliable, ordered stream of bytes. Setup is the **three-way handshake**:

1. The client sends SYN: "I want to connect", with a starting sequence number.
2. The server replies SYN-ACK: "agreed", with its own starting number.
3. The client sends ACK. Both sides now number every byte and resend anything lost.

The way a connection fails tells you where to look. If the machine is reachable but nothing listens on the port, its OS replies with a reset, and you see "connection refused". A **firewall** filters network traffic. If one silently drops the packets, nothing comes back at all, and you see "timed out".

**UDP**, the User Datagram Protocol, makes the opposite trade. It sends independent messages called datagrams, with no handshake, no resending and no ordering. That means less overhead, and the application has to deal with loss itself. DNS queries usually use UDP, and so do many VPN tunnels. Two common VPN technologies show this: WireGuard runs over UDP, and IPsec VPNs commonly use UDP ports 500 and 4500.

| | TCP | UDP |
|---|---|---|
| Setup | Three-way handshake | None |
| Delivery | Reliable and ordered | May be lost or reordered |
| Typical use | HTTPS, posture uploads | DNS, many VPN tunnels, voice calls |`,
      },
      {
        title: 'DNS: from a name to an address',
        body: md`People and config files use names, but packets need IP addresses. So something has to translate.

**DNS**, the Domain Name System, turns a name such as \`policy.example.com\` into an IP address. Here's how a lookup goes:

1. The device asks a **resolver**. A resolver is the DNS server the device was configured to use, and it's usually asked over UDP port 53.
2. The resolver answers from its cache, or asks other DNS servers on the device's behalf.
3. The answer comes back as a record. An \`A\` record holds an IPv4 address, and an \`AAAA\` record holds an IPv6 address.
4. Each answer has a TTL, short for time to live. It says how long the answer may be cached.

VPNs often change DNS, and that's where posture uploads get caught. With **split DNS**, internal names such as \`policy.corp.internal\` resolve only through the company's own DNS server. The laptop can reach that server only through the tunnel. So a posture check that runs before the tunnel exists can't resolve those names.

To look up a name yourself:

\`\`\`powershell
Resolve-DnsName policy.example.com        # Windows PowerShell
\`\`\`

\`\`\`bash
dig +short policy.example.com             # Linux and macOS
\`\`\``,
      },
      {
        title: 'TLS and HTTP: a private, verified conversation',
        body: md`A TCP connection carries bytes, but anyone on the path could read them or change them. And how would you know you reached the real server, not an impostor? That's the job of TLS.

**TLS**, Transport Layer Security, runs on top of TCP and adds three things:

- **Encryption**, so others on the network can't read the data.
- **Integrity**, so any change to the data is detected.
- **Server authentication**, so the client knows it reached the real server.

Authentication rests on a key pair. A **key pair** is two linked keys: a **public key** that anyone may see, and a private key that only the server holds.

The server can use its private key to make a **signature** on some data, and anyone with the public key can check that signature. A valid signature proves that the signer held the private key, and that the data wasn't changed.

A **certificate** is a document that says "this public key belongs to \`policy.example.com\`", signed by someone the client trusts. That signer is a **certificate authority** (CA).

Usually the CA at the top doesn't sign the server's certificate itself. An intermediate CA signs it, and a **root CA** signs the intermediate CA's certificate. A root CA is the CA at the very top, and the client must already trust it. That sequence of certificates, from the server's up to the root, is the **certificate chain**.

In the TLS **handshake**, the client sends a hello that includes the server name it wants. That field is called SNI, Server Name Indication. The server sends back its certificate, and both sides agree on encryption keys. In TLS 1.3 this takes one round trip. Then the client checks three things:

1. The certificate chain ends at a root CA in the client's **trust store**. The trust store is the list of root CAs the client trusts.
2. The name in the certificate matches the name the client asked for.
3. The certificate has not expired.

Any failure stops the connection before data is sent. Some products also use **mutual TLS**, where the client presents its own certificate too, so the server can identify the device.

Now the top layer. **HTTP**, the Hypertext Transfer Protocol, is the request and response format. A request has a method such as \`GET\` or \`POST\`, a path, headers and an optional body. A response has a status code, such as \`200\` (OK), \`401\` (not authenticated), \`403\` (not allowed) or \`500\` (server error). HTTPS is simply HTTP carried inside TLS.

Where does a NAC product fit in? **NAC** stands for network access control. A NAC product decides whether a device may join a network. Some NAC products enforce at the switch or Wi-Fi access point, which passes a device's traffic only after the device authenticates. That's the 802.1X standard. Others use software on the device that uploads posture over HTTPS, as in this lesson's problem.`,
      },
    ],
    example: {
      title: 'Finding which layer failed',
      steps: [
        md`**Name.** \`dig +short policy.lab.example\` prints \`10.20.0.15\`. DNS works, so move up a layer.`,
        md`**TCP.** \`nc -vz policy.lab.example 443\` tries to open a TCP connection and reports that it succeeded. The port is open and reachable.`,
        md`**TLS.** \`curl -v https://policy.lab.example/api/health\` stops with \`SSL certificate problem: unable to get local issuer certificate\`. So who issued the certificate? \`openssl s_client -connect policy.lab.example:443 -servername policy.lab.example\` shows it was the lab's own inspection CA.

Here's what's going on. This VM's traffic passes through a lab **proxy**. A proxy is a server that sits between the VM and the network and forwards its traffic. This one re-signs TLS with the lab CA, and this VM's trust store doesn't contain that CA.`,
        md`**Decision.** Add the lab CA to this VM's trust store with \`sudo cp lab-ca.crt /usr/local/share/ca-certificates/\` and \`sudo update-ca-certificates\`. Then run the upload again.`,
      ],
      result: md`\`curl -v\` now completes the handshake and gets an HTTP \`200\` response. The posture upload succeeds, with certificate checking still on.

The close alternative is to switch the check off: \`curl -k\`, \`verify=False\` in a Python test client, or, in C#, an \`HttpClientHandler\` whose certificate check always returns \`true\`. \`HttpClientHandler\` is the object that configures an HTTP client's connections. The upload succeeds that way too. But now the client accepts any certificate, including an attacker's, and the test no longer checks what customers actually run.`,
    },
    agentMistake: md`The most dangerous network "fix" an agent makes is turning off certificate checks to get past a TLS error. Here's how it looks in three languages:

\`\`\`python
requests.post(url, json=report, verify=False)              # Python requests
\`\`\`

\`\`\`cpp
curl_easy_setopt(handle, CURLOPT_SSL_VERIFYPEER, 0L);      // libcurl in C++
curl_easy_setopt(handle, CURLOPT_SSL_VERIFYHOST, 0L);
\`\`\`

\`\`\`csharp
handler.ServerCertificateCustomValidationCallback =        // C# HttpClientHandler
    HttpClientHandler.DangerousAcceptAnyServerCertificateValidator;
\`\`\`

Why is this a big deal, even in a test helper? At a security company it's a vulnerability, because helpers get copied into product code. Search diffs for \`verify=False\`, \`VERIFYPEER, 0\`, \`VERIFYHOST, 0\`, \`DangerousAcceptAnyServerCertificateValidator\`, certificate callbacks that just return \`true\`, \`-k\` and \`--insecure\`.

Two quieter mistakes are worth catching too. One treats an open port as proof that the service is healthy. The other wraps every network error in one retry loop, which makes a DNS failure and a certificate failure look the same in the logs.`,
    verify: md`Test one layer at a time, from the bottom up:

| Layer | Windows | Linux and macOS |
|---|---|---|
| DNS | \`Resolve-DnsName host\` | \`dig +short host\` |
| TCP | \`Test-NetConnection host -Port 443\` | \`nc -vz host 443\` |
| TLS | \`curl.exe -v https://host/\` | \`openssl s_client -connect host:443 -servername host\` |
| HTTP | \`curl.exe -v https://host/path\` | \`curl -v https://host/path\` |

When you need to see what really went over the wire, use Wireshark. Wireshark is a packet capture tool, and it shows the actual packets, including the TCP handshake and the TLS hello.

For the SDK's own tests, add a negative test. A **negative test** checks that the code refuses or fails correctly. Start a local HTTPS server with a self-signed certificate, and assert that the client refuses to send the report. A **self-signed** certificate is signed by its own key instead of by a CA the client already trusts. So a correctly configured client refuses it, unless someone has deliberately added it to the trust store.`,
    misconception: {
      claim: 'If I can ping the server, the network is fine.',
      correction: md`\`ping\` uses ICMP, the Internet Control Message Protocol, which is a different protocol from TCP. A successful ping shows only that the machine answered ICMP. It says nothing about TCP port 443, TLS or HTTP. Many servers block ping while serving HTTPS normally. So test the layer your program actually uses.`,
    },
    recap: [
      md`TCP opens a connection with a three-way handshake and delivers reliably. UDP sends datagrams with no setup. "Refused" and "timed out" point to different causes.`,
      md`DNS turns names into addresses. With VPN split DNS, internal names may not resolve before the tunnel is up.`,
      md`TLS checks the certificate chain, the name and the expiry date. Fix a trust problem by trusting the right CA, never by turning verification off.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: 'A connection to port 443 fails. One machine reports "connection refused" and another reports "timed out". What does each suggest?',
        answer: md`"Refused" means a machine answered with a TCP reset. The host is reachable, but nothing listens on that port, for example because the server program is stopped. "Timed out" means no answer came back at all, usually because a firewall dropped the packets, a route is wrong or the host is down. So don't lump them together as "server down". A refusal proves the host is up.`,
      },
      {
        kind: 'scenario',
        question: md`A posture upload works on office Wi-Fi but fails at home before the VPN connects, with "could not resolve host: policy.corp.internal". What is happening, and how would you change the design?`,
        answer: md`The name exists only in the company's internal DNS. The laptop can reach that DNS server only from the office network or through the tunnel. At home, before the tunnel exists, the home resolver has no answer. So the upload that happens before connecting needs an endpoint with a public DNS name, such as the VPN gateway itself. You might suspect the TLS certificate. But the error happened at name resolution, before any TCP or TLS step.`,
      },
      {
        kind: 'transfer',
        question: 'Your test suite must prove that the client never sends posture data to a server with a forged certificate. Design one negative test.',
        answer: md`Start a local HTTPS server that presents a self-signed certificate, or a valid certificate for a different name. Then make the expected hostname lead to that server. The **hosts file** is a local file that maps names to addresses, so one line there, such as \`127.0.0.1 policy.example.com\`, sends the client to your local server. Now assert two things: the upload fails with a certificate error, and the server received no request body. Why not just test the success path against the real server? Because that test would still pass if someone turned verification off.`,
      },
    ],
    sources: [
      { title: 'RFC 9293: Transmission Control Protocol (TCP)', url: 'https://www.rfc-editor.org/rfc/rfc9293' },
      { title: 'RFC 8446: The Transport Layer Security (TLS) Protocol Version 1.3', url: 'https://www.rfc-editor.org/rfc/rfc8446' },
      { title: 'Microsoft Learn: Test-NetConnection', url: 'https://learn.microsoft.com/en-us/powershell/module/nettcpip/test-netconnection' },
    ],
  },

  'scripting-python': {
    minutes: 42,
    problem: md`Every night, CI runs the SDK's C++ test binaries on Windows, macOS and Linux. **CI**, short for continuous integration, is the system that builds and tests every change. A **test binary** is a compiled test program. A Python script starts each binary and posts a summary.

Last week one binary crashed halfway through. The script printed "done", exited with code 0, and the dashboard stayed green for three days. How? The script started the binary and never looked at how it ended.

You know some C# but no Python, so this lesson starts with the Python you need to read that script, and then fixes it.`,
    sections: [
      {
        title: 'Python basics, with bridges from C#',
        body: md`**Python** is a programming language the team uses for scripts. A **script** is a short program that automates work around the C++ code, such as starting test binaries, reading their reports and posting summaries.

A script is a \`.py\` file. You run it with \`python runner.py\`. On many Linux and macOS machines the command is \`python3\` instead. There's no project file and no separate compile step: Python reads the file and runs it from the top.

That has a consequence you should know from day one. A misspelled name is reported only when Python reaches that line. So a typo in an error-handling branch can sit unnoticed until the day that error happens.

The table covers what you need to read this lesson's code. The last column is an optional bridge if you've written some C#, so skip it if it doesn't help.

| Python | What it means | If you have written C# |
|---|---|---|
| A line ending in \`:\`, then lines indented under it | The indented lines form a **block**: the body of an \`if\`, a loop or a function. Indentation is the syntax, 4 spaces by convention. | C# marks a block with \`{ }\` braces instead. |
| \`count = 0\` | Creates a variable. You write no type and no semicolon. The value has a type; the variable doesn't. | C# would write \`int count = 0;\`, declaring the type. |
| \`def classify(code: int) -> str:\` | Defines a **function** named \`classify\`. \`: int\` and \`-> str\` are **type hints**: optional notes about the expected types, which Python does not check when the code runs. | Like a C# method \`string Classify(int code)\`, except that the C# compiler enforces the types. |
| \`["a", "b"]\`, \`{"a": 1}\`, \`{"a", "b"}\` | Three collections. A **list** keeps values in order. A **dict** maps keys to values. A **set** holds values without duplicates. \`{}\` is an empty dict; an empty set is \`set()\`. | C#'s collection classes \`List<string>\`, \`Dictionary<string, int>\` and \`HashSet<string>\`. |
| \`f"{name} failed"\` | An **f-string**. Each \`{ }\` is replaced by the value inside it. A format can follow a colon: \`f"{code:08X}"\` writes 8 hexadecimal digits. | C#'s interpolated string, \`$"{name} failed"\`. |
| \`with open(path, encoding="utf-8") as f:\` | Opens the file for the indented block, and closes it when the block ends, even if an error happens inside. | C#'s \`using\` statement, which releases a file or other resource at the end of its block. |
| \`try:\`, then \`except OSError as e:\` | An **exception** is an error object that stops normal flow. If the \`try\` block raises one of that type, the \`except\` block runs instead of the script stopping. \`raise\` creates one. | C#'s \`try { } catch (IOException e) { }\`, and \`throw\`. |
| \`import json\`, \`from pathlib import Path\` | Loads a **module**. A module is a file of ready-made code. The second form brings in just one name from it. | C#'s \`using System.Text.Json;\` line at the top of a file. |
| \`capture_output=True\` | A **keyword argument**: the argument is passed by name. Python names are written in \`snake_case\`. | A C# named argument, such as \`captureOutput: true\`. |

A few more words you'll see. \`None\` means "no value". \`True\` and \`False\` are the two boolean values. \`and\`, \`or\` and \`not\` combine conditions, and \`elif\` means "else if". An empty list, dict or string counts as false in an \`if\`.

Here's most of that in one small program:

\`\`\`python
def classify(code: int) -> str:              # a function that takes an int and returns a str
    if code == 0:                            # ":" starts the block; no parentheses needed
        return "passed"                      # this indented line is the if's block
    return f"exited with {code}"             # f-string: {code} is replaced by the value

results = {"detect_tests": 0, "policy_tests": 2}   # a dict: each name maps to a number
for name, code in results.items():                 # .items() gives (key, value) pairs; "name, code" unpacks each one
    print(f"{name}: {classify(code)}")

print(classify("oops"))                      # runs anyway: type hints are not checked
\`\`\`

Saved as \`demo.py\` and run with \`python demo.py\`, it prints:

\`\`\`text
detect_tests: passed
policy_tests: exited with 2
exited with oops
\`\`\`

Look at the last line. Python ran \`classify("oops")\` and produced nonsense instead of refusing. A C++ or C# compiler would have rejected that call before the program ever ran. That's why every line of a script needs a test that actually runs it.`,
      },
      {
        title: md`Run a program with \`subprocess.run\` and read how it ended`,
        body: md`Now the heart of the runner: starting another program and finding out how it ended. Let's get the words straight first.

Words you'll need:

- A **process** is a running program, with its own memory, managed by the operating system.
- A **child process** is a process that another program started. The program that started it is its parent.
- An **exit code** is the integer a process hands its parent when it ends. By convention 0 means success and anything else means failure.
- **stdout**, standard output, is the stream where a program writes its normal output.
- **stderr**, standard error, is the stream for errors and diagnostics.

\`subprocess.run\` starts a child process, waits for it to end, and returns a result object. The result's \`returncode\` is the exit code. In C#, the \`Process\` class does the same job with \`Process.Start\`, then \`WaitForExit()\`, then \`ExitCode\`.

\`\`\`python
import subprocess
import sys
from pathlib import Path                     # bring in only the name Path from the pathlib module

# "A if condition else B" picks A or B. sys.platform is "win32" on every Windows, 64-bit included.
exe = "detect_tests.exe" if sys.platform == "win32" else "detect_tests"
cmd = [str(Path("build") / exe), "--gtest_output=xml:reports/detect.xml"]   # a list of two strings

result = subprocess.run(                     # start the child and wait until it ends
    cmd,
    capture_output=True,                              # keep stdout and stderr on result
    text=True, encoding="utf-8", errors="replace",    # decode bytes to str
    timeout=600,                                      # seconds
)
print(result.returncode, result.stderr[-2000:])       # [-2000:] means the last 2,000 characters
\`\`\`

Let's walk through it, because every argument matters:

- \`Path("build") / exe\` joins two parts of a path with the right separator for the OS, and \`str(...)\` turns the result into a plain string.
- \`--gtest_output=xml:reports/detect.xml\` asks GoogleTest to also write its results to an XML report file. GoogleTest is the C++ test framework the binaries are built with, and **XML** is a text format made of nested, tagged elements.
- \`cmd\` is a list, and each element becomes exactly one argument. No shell reads it. A **shell** is the program that interprets typed commands, such as \`/bin/sh\` on Linux or \`cmd.exe\` on Windows. The next section shows why skipping it matters.
- \`capture_output=True\` stores the output on the result instead of printing it.
- \`text=True\` decodes the child's bytes into \`str\`, Python's text type.
- \`encoding="utf-8"\` says how to decode those bytes. Set it explicitly, because the default depends on the Python version and the system's settings. On Windows the default has long been a legacy code page rather than UTF-8. A **code page** is an older, region-specific character encoding. **UTF-8** is the standard encoding that can represent every character.
- \`errors="replace"\` puts a placeholder character in place of any byte that isn't valid text, instead of raising an error.
- \`timeout\` kills the child and raises \`subprocess.TimeoutExpired\` if it runs too long. So one hung test can't block CI forever.
- \`result.stderr[-2000:]\` is a **slice**. A slice is a piece of a string or list, and this one is the last 2,000 characters, or the whole string if it's shorter.

There's one more option, and it changes how failure looks. Add \`check=True\` when any failure should stop the script. Then \`run()\` raises \`subprocess.CalledProcessError\`, which carries \`returncode\`, \`stdout\` and \`stderr\`. Without \`check=True\`, \`run()\` returns normally whatever the exit code was, and only \`result.returncode\` tells you how the child ended. That's exactly the trap the nightly script fell into.

**Exit codes tell you how it ended.**

| \`returncode\` | Meaning for a GoogleTest binary |
|---|---|
| \`0\` | Every test passed |
| \`1\` | At least one test failed (\`RUN_ALL_TESTS()\`, the GoogleTest call that runs every test, returns 1) |
| Negative, such as \`-11\` | Linux or macOS: killed by signal 11, \`SIGSEGV\`, a crash. \`-6\` is \`SIGABRT\`, often a failed \`assert\` |
| Very large, such as \`3221225477\` | Windows: crash code \`0xC0000005\`, an access violation |
| Anything else | The program chose its own code; read its documentation |

The crash rows need a word. The **kernel** is the core of the operating system. A **signal** is a notice the kernel sends to a process, and some signals, such as \`SIGSEGV\`, end the process by default.

\`SIGSEGV\` means a **segmentation fault**: the program touched memory it may not use. Python reports death by a signal as a negative number on POSIX systems. **POSIX** systems are the Unix-like ones, such as Linux and macOS.

On Windows, the same kind of crash is called an **access violation**, and Python shows its crash code as a positive number. A C# program that starts the same binary with the \`Process\` class sees \`-1073741819\` instead, because its \`ExitCode\` is a signed \`int\`. Both numbers are \`0xC0000005\`.

So the classifier grows to cover every row:

\`\`\`python
def classify(code: int) -> str:
    if code == 0:
        return "passed"
    if code == 1:
        return "tests failed"
    if code < 0:
        return f"killed by signal {-code}"
    if code >= 0xC0000000:                       # 0x... is a hexadecimal number
        return f"Windows crash 0x{code:08X}"     # :08X writes 8 hex digits, padded with zeros
    return f"exited with {code}"
\`\`\`

Your own script must report failure the same way the test binaries do. It must exit with a non-zero code when anything failed, so CI marks the job red.`,
      },
      {
        title: 'Never hand outside input to a shell',
        body: md`Why does the list form matter so much? Because of what a shell does with a string.

With \`shell=True\`, Python passes one string to the system shell, and the shell interprets special characters such as \`;\`, \`&\`, \`|\` and \`$( )\`. In \`sh\`, a \`;\` means "end this command and start another". \`cmd.exe\` uses \`&\` for the same job. Now suppose part of that string comes from outside the script, such as a branch name, a config file or a web form. An attacker can put a \`;\` in it and append a command of their own. This is **command injection**.

\`\`\`python
# Unsafe: the filter comes from a pull-request label
pattern = label                                   # e.g. "Detect*; rm -rf ~"
subprocess.run(f"./detect_tests --gtest_filter={pattern}", shell=True)

# Safe: the whole pattern is one argument, and ";" is just a character
subprocess.run(["./detect_tests", f"--gtest_filter={pattern}"], timeout=600)
\`\`\`

In that example label, everything after the \`;\` runs as a second command. \`rm -rf ~\` deletes everything in the home folder, without asking.

The list form needs no quoting rules and behaves the same on every OS. Escaping quotes by hand is fragile, because \`sh\` and \`cmd.exe\` follow different rules.`,
      },
      {
        title: md`Files and JSON with \`pathlib\` and \`json\``,
        body: md`The runner needs two more skills: reading a config file and writing a report.

**JSON**, short for JavaScript Object Notation, is a text format for data built from lists and key-value objects, such as \`{"binaries": ["detect_tests"], "timeout_s": 600}\`. Lots of tools read and write it, so it suits config files and reports. \`json.loads()\` turns JSON text into Python dicts and lists, and \`json.dumps()\` turns them back into text.

\`pathlib.Path\` represents a file system path. You've already seen its \`/\` operator join parts with the right separator for the OS. Its methods \`exists()\`, \`read_text()\`, \`write_text()\`, \`mkdir()\` and \`glob()\` replace most of the older \`os.path\` functions. \`glob()\` finds files by a pattern such as \`*.xml\`.

Here's the rest of the runner. Put it in one file after the three import lines from the \`subprocess.run\` snippet and the final \`classify\` function, because it uses \`subprocess\`, \`sys\`, \`Path\` and \`classify\`. Read the comments as you go, because they explain each new piece of syntax.

\`\`\`python
import json

def main() -> int:
    # Read the file as text, then parse the JSON: config becomes a dict that holds a list.
    config = json.loads(Path("ci/tests.json").read_text(encoding="utf-8"))
    Path("reports").mkdir(exist_ok=True)          # create the folder; no error if it exists
    summary = {}                                  # an empty dict
    for name in config["binaries"]:               # the list stored under the key "binaries"
        exe = name + (".exe" if sys.platform == "win32" else "")
        cmd = [str(Path("build") / exe), f"--gtest_output=xml:reports/{name}.xml"]
        try:
            r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8",
                               errors="replace", timeout=config["timeout_s"])
            summary[name] = {"result": classify(r.returncode), "stderr_tail": r.stderr[-1000:]}
        except subprocess.TimeoutExpired:         # the child ran longer than the timeout
            summary[name] = {"result": "timed out"}
        except FileNotFoundError:                 # the binary does not exist
            summary[name] = {"result": "binary missing"}
    Path("reports/summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
    # A list comprehension: build a list from a loop and a condition in one expression.
    failed = [n for n, s in summary.items() if s["result"] != "passed"]
    # len(x) is the number of items in x. file=sys.stderr sends the line to stderr instead of stdout.
    print(f"{len(failed)} of {len(summary)} binaries failed: {failed}", file=sys.stderr)
    return 1 if failed else 0                     # an empty list counts as false

if __name__ == "__main__":     # true for "python runner.py", false when a test imports this file
    sys.exit(main())           # end the script, with main()'s return value as the exit code
\`\`\`

The last two lines are Python's usual entry point, and they look strange at first. \`__name__\` equals \`"__main__"\` only when the file is run directly. So \`python runner.py\` calls \`main()\`, while a test that imports the file to check \`classify\` starts no binaries. Together they play the role of the \`Main\` method where a C# program starts.`,
      },
    ],
    example: {
      title: 'One crash among three binaries',
      steps: [
        md`Input: \`ci/tests.json\` contains \`{"binaries": ["detect_tests", "network_tests", "policy_tests"], "timeout_s": 600}\`.`,
        md`\`detect_tests\` returns 0, so it's classified "passed". Then, on Linux, \`network_tests\` crashes with a segmentation fault and returns \`-11\`, which is classified "killed by signal 11". The loop records it and moves on to the next binary.`,
        md`\`policy_tests\` returns 0. The script writes \`reports/summary.json\`, prints \`1 of 3 binaries failed: ['network_tests']\` to stderr, and exits with 1.`,
      ],
      result: md`CI marks the job red the same night, and \`summary.json\` shows which binary crashed and the end of its stderr.

Why not just use \`subprocess.run(cmd, check=True)\` with no \`try\`? That's the close alternative, and it only half works. The job goes red too. But the crash raises \`CalledProcessError\` at \`network_tests\`, so \`policy_tests\` never runs and no summary is written. The morning report is missing two results.`,
    },
    agentMistake: md`A typical agent-written runner looks fine at a glance:

\`\`\`python
subprocess.run(f"{binary} --gtest_filter={args.filter}", shell=True)   # args: command-line options
print("tests done")
\`\`\`

Look again, and you'll find four problems:

1. The result is thrown away, so crashes look like success.
2. The filter goes through a shell, so it can inject commands.
3. There's no timeout, so a hung test hangs CI.
4. Nothing sets the script's own exit code.

Also watch for \`except Exception: pass\` around the call. \`pass\` is a statement that does nothing, so this silently swallows \`TimeoutExpired\` and \`FileNotFoundError\`. In review, ask one question of every \`subprocess\` call: what happens when the child crashes, hangs or is missing?`,
    verify: md`How do you test a runner without waiting for a real crash? Point it at fake children made from the Python interpreter itself. Each one ends in a different way on demand:

\`\`\`python
# sys.executable is the path of the Python running this script; "-c" runs the next string as code.
[sys.executable, "-c", "import sys; sys.exit(3)"]                     # plain failure
[sys.executable, "-c", "import time; time.sleep(30)"]                 # hang; run with timeout=1
[sys.executable, "-c", "import os, signal; os.kill(os.getpid(), signal.SIGSEGV)"]  # crash, POSIX only
\`\`\`

Assert that the runner records each one and returns 1. Then check the script's own exit code from the shell: \`echo $?\` in bash, \`$LASTEXITCODE\` in PowerShell.`,
    misconception: {
      claim: md`If \`subprocess.run\` did not raise an exception, the program succeeded.`,
      correction: md`Without \`check=True\`, \`run()\` returns normally for every exit code, crashes included. Success is \`result.returncode == 0\`, not the absence of an exception. With \`check=True\`, a non-zero code raises \`CalledProcessError\`. Then you must catch it if you still want to run the remaining binaries and write a report.`,
    },
    recap: [
      md`Python marks blocks by indentation and finds mistakes only when a line runs. \`with\` closes a file at the end of its block, \`try\`/\`except\` catches exceptions, and \`subprocess.run\` starts a program, waits and returns its exit code.`,
      md`Pass a list of arguments, capture output as text with an explicit encoding, set a timeout, and read \`returncode\`.`,
      md`Zero is success, and GoogleTest uses 1 for failed tests. Negative codes on Linux and macOS are signals, and very large codes on Windows are crash codes.`,
      md`Never use \`shell=True\` with input from outside, and make the script's own exit code non-zero when anything failed.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`On Linux, \`subprocess.run\` returns \`returncode == -11\` for a test binary. What happened?`,
        answer: md`The binary was killed by signal 11, \`SIGSEGV\`. In other words, it crashed with a segmentation fault. Python reports death by a signal as a negative number on Linux and macOS. It doesn't mean "11 tests failed", which is the easy misreading. GoogleTest reports failed tests with exit code 1 and prints the count in its output.`,
      },
      {
        kind: 'scenario',
        question: md`A teammate's script runs \`subprocess.run(f"git log {branch}", shell=True, capture_output=True)\`, where \`branch\` comes from the CI trigger, and never reads \`returncode\`. CI is green. What two problems do you raise, and what is the fix?`,
        answer: md`First, command injection. Branch names can contain characters such as \`;\`, which a shell treats as a command separator, so a crafted branch name runs its own command on the CI machine. Second, an ignored exit code. If \`git log\` fails, the script carries on with empty output and stays green. The fix is \`subprocess.run(["git", "log", branch], capture_output=True, text=True, check=True, timeout=60)\`, or reading \`returncode\` explicitly. Wrapping \`branch\` in quotes by hand looks like a fix, but it isn't a reliable one. Quoting rules differ between shells and are easy to get wrong.`,
      },
      {
        kind: 'transfer',
        question: md`A Windows tool writes its result to \`result.json\` and always exits with 0, even when it fails. How do you make your script fail loudly?`,
        answer: md`Here the exit code carries no information, so check the file instead. After the run, confirm that \`result.json\` exists and was modified after the tool started. Then parse it with \`json.loads\` and check the field that reports success. If the file is missing, stale, unparseable or reports failure, print why and exit with a non-zero code. Whatever you do, don't trust exit code 0. This tool has already told you it doesn't use exit codes for failure.`,
      },
    ],
    sources: [
      { title: 'Python docs: subprocess', url: 'https://docs.python.org/3/library/subprocess.html' },
      { title: 'Python docs: pathlib', url: 'https://docs.python.org/3/library/pathlib.html' },
      { title: 'Python docs: json', url: 'https://docs.python.org/3/library/json.html' },
    ],
  },

  'scripting-pytest': {
    minutes: 35,
    problem: md`Your runner script now has a function, \`parse_gtest_xml(path)\`, that reads a GoogleTest XML report and returns the names of the failed tests. **XML** is a text format made of nested, tagged elements.

An agent adds tests for it in a file called \`tests/check_parser.py\` and reports "all tests pass". CI is green too. **CI**, short for continuous integration, is the system that builds and tests every change.

But none of the new tests ran. pytest never even looked inside that file, and nothing told anyone. This lesson shows you how that happens and how to catch it.`,
    sections: [
      {
        title: 'How pytest finds and checks tests',
        body: md`**pytest** is a Python test framework. A **test framework** is a library that finds tests, runs them and reports the results, the way GoogleTest does for C++.

The difference that matters most is how tests are found. GoogleTest runs a test because you wrote it with the \`TEST\` macro. pytest instead **collects** tests by name. When you run \`pytest\`, it starts from the current folder, or from the \`testpaths\` in its config file, and collects:

- files named \`test_*.py\` or \`*_test.py\`;
- inside them, functions whose names start with \`test\` (usually written \`test_...\`);
- and methods whose names start with \`test\`, inside classes whose names start with \`Test\` and that have no \`__init__\` method. \`__init__\` is Python's name for a constructor.

Everything else is ignored, without a warning. That's the trap from the problem. So how do you see what pytest found? \`pytest --collect-only -q\` lists exactly what would run, like a GoogleTest binary's \`--gtest_list_tests\` flag.

Tests use Python's plain \`assert\` statement, followed by a condition that must be true. A failing \`assert\` raises an \`AssertionError\` and ends that test, like GoogleTest's \`ASSERT_*\`.

Here's a detail that makes failures easier to read. When pytest imports a test module, which is one of your test files, it rewrites each \`assert\` so that a failure shows the values on both sides:

\`\`\`text
>       assert parse_gtest_xml(report) == ["DetectTest.FindsDefender"]
E       AssertionError: assert ['DetectTest.FindsClam'] == ['DetectTest.FindsDefender']
\`\`\`

That rewriting covers test modules and \`conftest.py\` files, which you'll meet in the next section. An \`assert\` inside a separate helper module still works, but it gives a bare message unless that module is registered with \`pytest.register_assert_rewrite\`.

To check that code raises an exception, write \`with pytest.raises(ValueError):\` around the call. It's the counterpart of GoogleTest's \`ASSERT_THROW\`.

Finally, pytest's own exit code matters in CI:

- 0 means every collected test passed.
- 1 means some failed.
- 5 means no tests were collected at all.`,
      },
      {
        title: 'Fixtures: shared setup, injected by name',
        body: md`Most tests need some setup first, such as a temporary folder or a sample report file. Copying that setup into every test gets old fast. A **fixture** is shared setup, prepared for a test before it runs.

In pytest, a fixture is a function marked with \`@pytest.fixture\`. That \`@\` line is a **decorator**. A decorator attaches extra behavior to the function below it.

Here's the clever part. A test asks for a fixture just by using the fixture's name as a parameter. pytest sees the name, calls the fixture function, and passes in the result.

Some fixtures also need cleanup, such as deleting a file the test used. For that, write \`yield\` where you would write \`return\`. \`yield\` hands the value to the test and pauses the fixture right there. When the test finishes, pass or fail, pytest resumes the fixture at the line after \`yield\`, and that's where the cleanup goes.

A fixture's **scope** says how often it's created:

- \`function\`, the default: fresh for every test;
- \`module\`: once per file;
- \`session\`: once per run.

A wider scope saves time, but every test in that scope shares one object. Keep that in mind, because it comes back in the checks.

If you know GoogleTest, the same jobs exist there under other names:

| pytest | GoogleTest counterpart |
|---|---|
| Fixture with the default \`function\` scope | \`SetUp()\` in a \`TEST_F\` fixture class, run before every test |
| Code after \`yield\` in that fixture | \`TearDown()\`, run after every test |
| Fixture with a wider scope, such as \`module\` | \`static void SetUpTestSuite()\`, run once for the whole suite |
| \`@pytest.mark.parametrize\` (next section) | \`TEST_P\` with \`INSTANTIATE_TEST_SUITE_P\` |

If you've used C#'s xUnit or NUnit test frameworks, the test class constructor or a \`[SetUp]\` method does the job of a function-scoped fixture.

Fixtures placed in a \`conftest.py\` file are available to every test in that folder and below, without an import.

pytest also ships built-in fixtures. Two you'll use all the time:

- \`tmp_path\` gives each test a new, empty temporary folder, as a \`pathlib.Path\`.
- \`monkeypatch\` changes environment variables or attributes for one test, and undoes the change afterwards. An **environment variable** is a named setting that a program inherits from whatever started it.

Here they are in action:

\`\`\`python
import pytest
from runner import parse_gtest_xml

# """...""" writes a string that spans several lines.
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

@pytest.fixture                  # decorator: registers the function below as a fixture
def report(tmp_path):            # tmp_path is a built-in fixture: a new, empty temporary folder
    path = tmp_path / "report.xml"
    path.write_text(ONE_FAILURE, encoding="utf-8")
    return path

def test_returns_only_failed_cases(report):      # the parameter name selects the fixture
    assert parse_gtest_xml(report) == ["DetectTest.FindsClam"]

def test_missing_report_raises(tmp_path):
    with pytest.raises(FileNotFoundError):       # passes only if the block raises this exception
        parse_gtest_xml(tmp_path / "absent.xml")
\`\`\``,
      },
      {
        title: 'parametrize, and choosing what to run',
        body: md`Say you want to test \`classify\` with five different exit codes. You could write five nearly identical tests. Or you can write one test and give it a table of inputs.

\`@pytest.mark.parametrize\` runs one test function once per row of inputs, like GoogleTest's \`TEST_P\`. Each row is reported as its own test, with the values in its name, such as \`test_classify[0-passed]\`. So you see exactly which input failed.

\`\`\`python
from runner import classify

@pytest.mark.parametrize(
    ("code", "expected"),        # a tuple (a fixed group of values): the parameter names
    [                            # a list with one tuple per row; each row is its own test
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

Notice where the expected values come from. Write them by hand, from the specification. If you compute them by calling the code under test, the test compares the code with itself, and it can never fail.

Once you have more than a handful of tests, you'll want to run just some of them:

| Command | Effect |
|---|---|
| \`pytest -k classify\` | Run only tests whose names match the expression, like GoogleTest's \`--gtest_filter\`; \`-k "parse and not slow"\` also works |
| \`pytest -x\` | Stop at the first failure |
| \`pytest -v\` | One line per test, including each parametrized row |
| \`pytest --lf\` | Rerun only the tests that failed last time |
| \`pytest tests/test_runner.py::test_classify\` | Run one test by its ID |`,
      },
    ],
    example: {
      title: 'Finding the tests that never ran',
      steps: [
        md`Input: \`tests/test_runner.py\` holds 6 tests, and the agent's \`tests/check_parser.py\` holds 3 more. \`pytest -q\` prints \`6 passed\`. But you expected 9. Where are the other three?`,
        md`\`pytest --collect-only -q\` lists only items from \`test_runner.py\`. The name \`check_parser.py\` matches neither \`test_*.py\` nor \`*_test.py\`, so pytest skipped the file silently.`,
        md`Rename it to \`tests/test_parser.py\`. Now \`pytest --collect-only -q\` reports 9 tests, and \`pytest -q\` shows \`1 failed, 8 passed\`. One of the agent's expected values was wrong, and nobody saw it while the file was never collected. You correct the expectation from the specification.`,
        md`Last, prove the tests can fail. Temporarily change \`parse_gtest_xml\` to return \`[]\`. \`pytest -x -k parse\` stops at the first failing parser test. Then undo the change.`,
      ],
      result: md`The suite now runs 9 tests, and you've watched the parser tests fail when the parser is broken.

Trusting the green CI run was the close alternative. So why was it green? pytest's exit code only describes the tests it collected. Exit code 5 appears only when nothing at all is collected, and here 6 other tests were.`,
    },
    agentMistake: md`Agent-written pytest code tends to fail quietly. Here are the four patterns to look for:

- **Never collected.** A file or function without the \`test_\` naming runs nothing and reports nothing.
- **Self-comparing expectations.** \`expected = classify(code)\` inside the test, or \`assert parse(x) == parse(x)\`. These can never fail.
- **Shared mutable fixtures.** **Mutable** means the object can be changed after it's created. A \`scope="session"\` fixture returns a dict that one test changes. Later tests see the change, so results depend on the order the tests run in.
- **Real paths.** Tests write to the repository, the home folder or a fixed name in \`/tmp\`, instead of \`tmp_path\`. They collide when tests run in parallel, and they leave files behind.

Count the collected tests before and after an agent's change. And ask of each expected value: where did this number come from?`,
    verify: md`- **Count what was collected.** Run \`pytest --collect-only -q\` and compare the count with what the change was supposed to add.
- **Break the code on purpose.** Return an empty list, or flip a condition, in the code under test. Confirm the new tests fail, then undo it.
- **Run alone, then together.** Run the new tests alone with \`-k\`, then in the full suite. A test that passes alone but fails in the full run is sharing state with another test.
- **Check pytest's exit code in CI**: 1 for failures, 5 for nothing collected.`,
    misconception: {
      claim: 'A green pytest run means my new tests passed.',
      correction: md`Green means every collected test passed. A file or function that pytest didn't collect never runs and never appears in the output. And exit code 5 appears only when the whole run collects nothing, so one ignored file inside a larger suite is silent. Count what was collected.`,
    },
    recap: [
      md`pytest collects \`test_*.py\` or \`*_test.py\` files, and the functions in them whose names start with \`test\`. Check what it found with \`--collect-only\`.`,
      md`Tests request fixtures by parameter name. Keep fixtures function-scoped unless sharing is safe, and use \`tmp_path\` and \`monkeypatch\` to stay off the real machine.`,
      md`\`parametrize\` turns a table of hand-written cases into separate tests. \`-k\` selects tests by name, and \`-x\` stops at the first failure.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Which of these does pytest collect by default? (a) \`tests/test_detect.py::test_av_running\` (b) \`tests/detect_test.py::check_av\` (c) \`tests/helpers.py::test_util\``,
        answer: md`Only (a). In (b), the file name matches \`*_test.py\`, but the function name doesn't start with \`test\`, so pytest skips the function. In (c), the function name is fine, but \`helpers.py\` doesn't match a test file pattern, so pytest never opens the file. So a function whose name starts with \`test\` isn't collected wherever it lives. Its file has to match a test file pattern too.`,
      },
      {
        kind: 'scenario',
        question: md`Five parametrized tests share a \`scope="session"\` fixture that returns a dict of fake product states. One case sets \`states["defender"] = "off"\`. Each test passes when run alone, but two fail when the whole file runs. Why, and what is the fix?`,
        answer: md`With session scope, every test receives the same dict. So a change made by one case is still there for the cases that run after it. Run alone, each test starts with a clean dict; in the full file, some start with a changed one. Make the fixture function-scoped so each test gets a fresh dict, or have it return a copy. Automatic retries won't fix this. The failure comes from deterministic shared state, and a retry would only hide it.`,
      },
      {
        kind: 'transfer',
        question: md`A function reads the SDK's config folder from the environment variable \`VENDOR_CONFIG_DIR\` and must fail clearly if the config is missing or malformed. How do you test it without touching the real machine?`,
        answer: md`Use \`tmp_path\` to create a config folder, and \`monkeypatch.setenv("VENDOR_CONFIG_DIR", str(tmp_path))\` to point the function at it. pytest restores the variable afterwards. Then parametrize over three cases, a valid config, a missing file and malformed JSON, with the expected result written by hand for each. Don't write test configs into the real \`/etc\` or \`C:\ProgramData\`. That needs admin rights, changes the machine, and collides with other tests running at the same time.`,
      },
    ],
    sources: [
      { title: 'pytest: How to use fixtures', url: 'https://docs.pytest.org/en/stable/how-to/fixtures.html' },
      { title: 'pytest: How to parametrize fixtures and test functions', url: 'https://docs.pytest.org/en/stable/how-to/parametrize.html' },
      { title: 'pytest: Good integration practices (test discovery)', url: 'https://docs.pytest.org/en/stable/explanation/goodpractices.html' },
    ],
  },

  'scripting-logs': {
    minutes: 35,
    problem: md`Every night, the SDK's detection tests run on 40 VM images. A **VM**, or virtual machine, is a whole computer simulated in software. An **image** is a saved VM setup, such as Windows 11 on an x64 processor.

The run produces one combined log of about 300 MB. **CI**, short for continuous integration, is the system that builds and tests every change, and it starts each log line with the image name, for example \`win11-x64 | [ RUN      ] DetectTest.FindsClam\`.

Your lead wants five lines each morning: how many tests failed, which fail most, and on which images. An agent's first script reported \`0 failures\` on a night when the dashboard was red. This lesson is about why, and about writing a parser you can trust.`,
    sections: [
      {
        title: 'Read huge files one line at a time',
        body: md`Start with the size, because a 300 MB log punishes careless reading.

\`f.read()\` and \`f.readlines()\` load the whole file into memory at once. For a 300 MB log, that means hundreds of megabytes of Python strings. Looping over the file object instead reads one line at a time, so memory stays flat however big the file is.

A **generator** is a function that hands values to its caller one at a time. You write one with \`yield\`. Each \`yield\` gives the caller's loop one value, then pauses the function until the loop asks for the next. C# has the same idea in iterator methods that use \`yield return\`.

\`\`\`python
import gzip
from pathlib import Path

def lines(path: Path):           # a generator: each yield hands one line to the caller's loop
    # Functions are values in Python: pick gzip.open for .gz files, otherwise the built-in open.
    opener = gzip.open if path.suffix == ".gz" else open
    with opener(path, "rt", encoding="utf-8", errors="replace") as f:   # "rt" means read as text
        for line in f:                    # reads one line at a time
            yield line.rstrip("\n")       # drop the line break at the end
\`\`\`

Two details protect the report. \`errors="replace"\` stops one bad byte from crashing the whole run. And \`gzip.open(..., "rt")\` reads a compressed log as text, without unpacking it to disk first.`,
      },
      {
        title: 'Regular expressions that match only what you mean',
        body: md`Now, how do you find the failure lines? With a regular expression. This is where most log scripts go wrong, so take it slowly.

A **regular expression**, or regex, is a pattern for matching text. For example, \`\d+\` means "one or more digits". Python's \`re\` module runs them.

A few rules make regex work smoothly in Python:

- Write patterns as **raw strings**, \`r"..."\`. In a normal Python string, a backslash starts an escape: \`"\n"\` is one line-break character, not a backslash and an n. In a raw string a backslash is just a backslash, so \`\d\` reaches the regex engine unchanged.
- Compile a pattern once with \`re.compile\`, outside the loop, not once per line.
- \`search\` looks for a match anywhere in the line. \`match\` only looks at the start. Both return a match object, or \`None\` when nothing matched.
- A **named group**, \`(?P<name>...)\`, captures part of the match. If you store the match in \`m\`, you read that part as \`m["name"]\`.

If you've used C#'s \`Regex\` class, two details differ. Its \`Match\` method searches anywhere, like Python's \`search\`. And its named-group form, \`(?<name>...)\`, is an error in Python.

Before writing any pattern, know the exact format of what you're matching. GoogleTest prints a result line for each failed test. Then, at the end, it repeats the failed names in a summary:

\`\`\`text
win11-x64 | [ RUN      ] DetectTest.FindsClam
win11-x64 | detect_test.cc:42: Failure
win11-x64 | [  FAILED  ] DetectTest.FindsClam (12 ms)
...
win11-x64 | [  FAILED  ] 1 test, listed below:
win11-x64 | [  FAILED  ] DetectTest.FindsClam
\`\`\`

See the trap? Counting every line that contains \`[  FAILED  ]\` counts each failure twice, plus one for every summary header. Only the per-test result line ends with a duration, so the pattern must require one.

That pattern uses more regex syntax than \`\d+\`, so here are its pieces before you read it:

- \`^\` matches the start of the line, and \`$\` matches the end.
- \`\d\` matches one digit. \`\w\` matches one letter, digit or underscore.
- A **character set**, written \`[...]\`, matches any one of the characters inside it. So \`[\w.-]\` matches a letter, digit, underscore, dot or hyphen, because inside a set \`.\` is just a dot. A \`^\` just inside the bracket flips it: \`[^ ,]\` matches any character except a space or a comma.
- \`+\` means "one or more of the thing just before it", so \`[\w.-]+\` matches a whole name such as \`win11-x64\`.
- Outside a set, \`.\` matches any character, so \`.*\` means "any number of any characters".
- A backslash before a special character makes it plain text: \`\|\`, \`\[\` and \`\(\` match the characters \`|\`, \`[\` and \`(\`.

Here's the pattern:

\`\`\`python
import re

# r"..." is a raw string: backslashes stay exactly as typed.
FAILED = re.compile(
    r"^(?P<vm>[\w.-]+) \| \[  FAILED  \] (?P<test>[^ ,]+).* \((?P<ms>\d+) ms\)$"
)
\`\`\`

Read it left to right:

1. \`^(?P<vm>[\w.-]+)\`: the image name, at the start of the line.
2. A space, a literal \`|\`, and a space.
3. The literal \`[  FAILED  ]\`. The brackets are escaped, because \`[\` normally starts a character set.
4. \`(?P<test>[^ ,]+)\`: the test name, up to a space or comma.
5. \`.*\`: anything at all. Parametrized tests add text here, such as \`, where GetParam() = 3\`.
6. \`\((?P<ms>\d+) ms\)$\`: a duration in parentheses, at the very end of the line.`,
      },
      {
        title: md`Count, normalize and summarize with \`Counter\``,
        body: md`Now you can find failures. Next, count them.

\`collections.Counter\` is a dict that counts things. A key that was never added reads as 0, so \`c[key] += 1\` works even for a new key. \`c.most_common(3)\` returns the three largest counts as (key, count) pairs.

\`\`\`python
from collections import Counter

RUN = re.compile(r"^[\w.-]+ \| \[ RUN      \] ")

def summarize(path: Path) -> int:
    by_test, by_vm, runs = Counter(), Counter(), 0      # three variables assigned at once
    for line in lines(path):
        if RUN.match(line):
            runs += 1
        elif m := FAILED.match(line):    # ":=" stores the match in m and tests it; no match gives None
            by_test[m["test"]] += 1
            by_vm[m["vm"]] += 1
    if runs == 0:
        # Ends the script: prints the message to stderr and exits with code 1.
        raise SystemExit("No test results found. Has the log format changed?")
    print(f"{sum(by_test.values())} failures in {runs} test runs")
    for test, n in by_test.most_common(3):   # (name, count) pairs, largest count first
        print(f"{n:4}  {test}")              # ":4" pads the number to a width of 4
    for vm, n in by_vm.most_common(2):
        print(f"{n:4}  {vm}")
    return 1 if by_test else 0               # an empty Counter counts as false
\`\`\`

The \`runs == 0\` guard is the most important line in the function. Why? A pattern that matches nothing produces exactly the same output as a night with no failures. So the script must prove that it saw test results at all.

Counting messages has one more problem. Failure messages often contain details that change every run, such as durations, memory addresses and temporary paths. So two failures with the same cause look like two different messages. Replace those details with placeholders before counting, and one root cause is counted as one message:

\`\`\`python
def normalize(msg: str) -> str:
    msg = re.sub(r"0x[0-9A-Fa-f]+", "<addr>", msg)      # replace every match with "<addr>"
    return re.sub(r"\d+", "<n>", msg)
\`\`\`

Last, a rule of thumb. **Structured output** is data in a format meant for programs, such as XML or JSON, rather than text meant for people. When a tool can write structured output, parse that instead of console text. \`--gtest_output=xml:report.xml\` produces \`<testcase>\` elements with \`<failure message="...">\` children, and \`xml.etree.ElementTree\` reads those without any regex. Keep regex for logs that have no structured form.`,
      },
    ],
    example: {
      title: 'From a false zero to a useful report',
      steps: [
        md`**Why zero?** The agent's pattern was \`^\[  FAILED  \]\`, and \`^\` anchors a pattern to the start of the line. But every line starts with an image name, so the pattern never matched, and the script printed \`0 failures\`. The agent's \`RUN\` pattern had the same anchor, so it matched nothing either. The agent's script had no \`runs == 0\` guard. With the guard, \`runs\` would have been 0, and the script would have stopped with an error instead of producing a green report.`,
        md`**What does a naive count give?** A quick substring count of lines containing \`[  FAILED  ]\` gives 86. That's 37 result lines, 37 names repeated in the summaries, and 12 summary headers. The fixed \`FAILED\` pattern, which allows the image prefix and requires a duration, matches exactly the 37 result lines.`,
        md`**Which test fails most?** \`by_test.most_common(3)\` shows that \`DetectTest.FindsClam\` failed 14 times. Its matching lines show that every one came from an \`arm64\` image. That points to one root cause, not 14 separate bugs.`,
        md`**Cross-check.** The total of 37 equals the sum of the \`failures\` attributes in that night's GoogleTest XML reports.`,
      ],
      result: md`The morning report is five lines long, and its total matches GoogleTest's own count. A format change now stops the script instead of producing a false green.

The close alternative, counting lines where \`"[  FAILED  ]" in line\` is true, reports 86, more than twice the real number. A plain \`"FAILED" in line\` is worse still. It also matches GoogleTest's closing \`1 FAILED TEST\` line, and passing tests whose names contain the word, such as \`HandlesFAILEDUpdate\`.`,
    },
    agentMistake: md`Three log-parsing mistakes come up again and again:

- **Anchored to the wrong place.** \`^\` assumes the line starts with the marker. But CI added a prefix, so nothing matches and the report says zero.
- **Substring counting.** \`"FAILED" in line\` counts the summary repeats, and matches test names that contain the word.
- **Whole-file reads.** \`open(path).read().splitlines()\` works on a small sample and runs out of memory on the CI machine.

Here's why they survive: all three pass a quick try on a small, hand-picked log. Catch them with a test log that contains every tricky line, and with a cross-check against an independent count.`,
    verify: md`- **Keep a tricky sample log.** Put a small sample under \`tests/data/\` that includes a prefixed result line, a summary repeat, a summary header, a parametrized failure and a passing test named \`HandlesFAILEDUpdate\`. Test the parser on it with pytest and hand-written expected counts.
- **Cross-check the total** against GoogleTest's own numbers: the \`failures\` attribute in the XML report, or the \`[  FAILED  ] N tests, listed below:\` header.
- **Count independently from the shell.** \`grep\` is the standard command-line tool for searching text, and \`zgrep\` does the same for gzip-compressed files: \`zgrep -cE '\[  FAILED  \] [^ ,]+.* \([0-9]+ ms\)$' nightly.log.gz\`.
- **Measure peak memory** on Linux with \`/usr/bin/time -v python summarize.py nightly.log.gz\`, and read \`Maximum resident set size\`. It should stay flat as the log grows.`,
    misconception: {
      claim: 'If the regex finds no failures, there were no failures.',
      correction: md`A pattern that matches nothing gives the same output as a clean night. A changed format and a prefix added by CI both produce a silent zero. So a trustworthy parser also counts something it must always see, such as \`[ RUN      ]\` lines. It fails loudly when that count is zero, or when it disagrees with the tool's own totals.`,
    },
    recap: [
      md`Stream big logs line by line with \`for line in f\`, using \`errors="replace"\`, and \`gzip.open\` for compressed files.`,
      md`Know the exact line format, anchor the pattern to it, and use named groups. Remember that GoogleTest's summary repeats every failed name.`,
      md`Count with \`Counter\`, and normalize details that change every run. Prove the parser saw results by counting \`RUN\` lines and comparing with the tool's own totals.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Why does counting lines that contain \`[  FAILED  ]\` give roughly twice the number of failed tests in a GoogleTest log?`,
        answer: md`Because GoogleTest reports each failure twice. It prints a result line for each failed test. Then, at the end, it prints a summary header and repeats each failed test's name on its own \`[  FAILED  ]\` line. So each failure is counted twice, plus one per header. You might blame automatic retries, but plain GoogleTest doesn't retry. It repeats the names in its summary.`,
      },
      {
        kind: 'scenario',
        question: md`Your list of top error messages shows \`timeout after 5012 ms querying WinDefend\` and \`timeout after 4988 ms querying WinDefend\` as separate entries with a count of 1 each, and 30 more like them. What do you change?`,
        answer: md`Normalize messages before counting. Replacing numbers, addresses and paths with placeholders turns all of them into \`timeout after <n> ms querying WinDefend\`, with a count of 32. A quicker fix would be to keep only the first two words of each message. Resist it. That merges these entries, but it also merges unrelated ones, such as timeouts while querying a different service.`,
      },
      {
        kind: 'transfer',
        question: md`A 20 GB log will not fit in memory, and you need its 10 most common normalized error messages. Which parts of this lesson's approach still work, and what does memory use depend on?`,
        answer: md`All of it still works. Read line by line, normalize each message, add it to a \`Counter\`, then call \`most_common(10)\`. Memory depends on the number of distinct normalized messages, not on the size of the file. If memory still grows, normalization is leaving unique details such as IDs or timestamps in the messages, so improve it. What fails is reading the file into a list and sorting it, because that needs memory for the whole 20 GB.`,
      },
    ],
    sources: [
      { title: 'Python docs: re (regular expressions)', url: 'https://docs.python.org/3/library/re.html' },
      { title: 'Python docs: collections.Counter', url: 'https://docs.python.org/3/library/collections.html#collections.Counter' },
      { title: 'GoogleTest: Advanced topics (XML and JSON reports)', url: 'https://google.github.io/googletest/advanced.html' },
    ],
  },

  'domain-oesis': {
    minutes: 27,
    problem: md`Picture a company that sells a VPN. A **VPN**, or virtual private network, is an encrypted tunnel from a laptop into a company network. The VPN company's customers want a rule: only laptops with antivirus on, firewall on, disk encrypted and no critical patches missing may connect. A **patch** is an update that fixes bugs and security holes in the OS or an app.

That sounds simple. But think about what the VPN company would have to build. Its engineers would need to recognize every antivirus, firewall and encryption product on Windows, macOS and Linux. And they'd have to keep up as each one ships new versions. That's a whole second business.

OPSWAT sells that recognition as an SDK called OESIS, and the team you're interviewing for builds and tests it.`,
    sections: [
      {
        title: 'What OPSWAT describes the SDK doing',
        body: md`Let's set up the vocabulary first, because the product sits on top of it.

Words you'll need:

- An **endpoint** is a device a person uses, such as a laptop or desktop.
- **Endpoint security applications** protect it. Antivirus finds and blocks malware. A firewall filters network traffic. Disk encryption makes the disk unreadable without a key. Patch management finds and installs patches. There are other kinds too.
- An **SDK**, or software development kit, is a library, with headers and documentation, that another company builds into its own product.

OPSWAT describes the OESIS Framework as a cross-platform SDK for Windows, macOS and Linux that supports thousands of third-party applications. Its public page groups the work into modules:

- **Device posture and compliance**: whether security products such as antimalware, firewalls and disk encryption are installed, running and configured properly. For example, is **real-time protection** on? That's the antivirus checking each file as it is opened, not only during a scan. And are the **definitions** current? Definitions are the data files an antivirus uses to recognize malware.
- **Vulnerability assessment**: matching installed applications and versions against known vulnerabilities. A **vulnerability** is a security flaw in a specific version of an application. A known vulnerability is one that has been published.
- **Patch management**: finding missing patches and installing them.
- **AppRemover**: uninstalling unwanted or non-compliant applications.

The last two are actions, not just checks. So they can be part of an automatic fix, which is called **remediation**.

Who builds on it? Among the companies that do, OPSWAT names four kinds of vendors. You've just met endpoint security vendors. The other three are known by acronyms, and all three decide who may reach what on a network:

- **NAC** stands for network access control. A NAC product decides whether a device may join a network at all.
- **ZTNA** stands for zero trust network access. A ZTNA product grants access one application at a time, per session, instead of letting a device onto the whole network. Zero trust gets its own lesson later.
- **SASE** stands for secure access service edge. A SASE product delivers those network and security checks as a cloud service.

What they share is the part that matters here: each one needs to know a device's security state before letting it in. The VPN in the problem is an illustration of the same idea. These vendors embed the SDK in the client software they install on each device.

Why would they buy this instead of building it? On Windows, **Security Center** is the part of Windows that tracks registered security products. But it covers only registered antivirus, antispyware and firewall products, and only on client editions such as Windows 10 and 11, not Windows Server. macOS and Linux have no shared equivalent.

So each product has to be read on its own terms. Each one keeps its state in its own places. On Windows, that might be files, the registry or a service. The **registry** is Windows' built-in settings database. A **service** is a program Windows runs in the background. Any of those can change with any release, so keeping detection correct is continuous engineering work.`,
      },
      {
        title: 'How a posture check decides',
        body: md`**Posture** is the security state of a device at one moment. So how does a posture check turn into a decision? It runs like this:

1. The vendor's client on the device calls the SDK.
2. The SDK checks the antivirus, firewall, disk encryption and patches, and produces a **posture report**. A posture report is a structured record of what it found.
3. The client sends the report to the vendor's **policy engine**. The policy engine is the server that holds the administrator's rules.
4. The policy engine compares the report with the rules and decides one of three things:
   - **allow**: full access;
   - **quarantine**: access only to a restricted part of the network, for example the servers that deliver updates;
   - **remediate**: tell the client what to fix, such as turning real-time protection on or updating definitions, then check again.

A report might look like the one below. The format is illustrative only. The real SDK's output is defined in OPSWAT's developer documentation.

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
        body: md`An **SDET**, or software development engineer in test, is an engineer whose code is the tests and tools that prove the product works. On this team, that means proving detection works. Five facts shape the job:

- **Accuracy is a matrix.** Each product, product version, OS release and CPU architecture is a separate case. A **CPU architecture** is a processor family, such as x64 or ARM. A new antivirus release can move its definitions date and break detection overnight.
- **Every fact has three answers.** Yes, no or unknown, because a check can be refused or a source can be missing.
- **Speed matters.** Checks run while the user waits to connect.
- **Stability matters.** The **integrator** is the company that builds the SDK into its own product, such as the VPN company. A **process** is a running program, and the SDK runs inside the integrator's process. So an SDK crash closes the customer's VPN client.
- **Public interfaces must stay compatible.** Integrators compile against the SDK's headers, so a new SDK version must not break apps built against an earlier one.

So how do you test all that? A **test fake** is a stand-in, written for tests, that returns chosen answers. Fakes can cover the decision logic. But only a real installation of the product proves that a detection is right.

That usually runs in a **virtual machine** (VM). A VM is a whole computer simulated in software. A **snapshot** is a saved machine state, and each test restores the VM from one, so every run starts from the same place.`,
      },
    ],
    example: {
      title: 'One laptop, one policy',
      steps: [
        md`Input: the report above, and the rule "real-time protection on, definitions at most 7 days old, firewall on, system drive encrypted, no missing critical patches".`,
        md`Decision: every fact passes except definitions age, which is 10 days against a limit of 7. So the policy engine chooses remediate. While remediation runs, the device is quarantined: it can reach the update servers and nothing else.`,
        md`The client asks for a definitions update, then runs the SDK check again. \`definitionsAgeDays\` is now 0.`,
        md`The new report passes every rule, and the policy engine allows full access.`,
      ],
      result: md`The user waits a short time and connects, and the administrator's log shows the remediation.

Now compare the close alternative: a rule that only asks "is an antivirus installed?" The same laptop would be allowed at once. So would a laptop with real-time protection switched off.`,
    },
    agentMistake: md`Two agent mistakes matter most in this domain.

**Invented detection details.** Ask an agent to support a new product version, and it may guess a registry path, a file name or an API. Then it writes a unit test with a fake that returns exactly what its code expects. A **unit test** checks one small piece of code on its own, without the real OS or product. The test passes and proves nothing, because the code and the fake share the same guess. So ask for evidence from a real installation: the key or file as it exists on a VM with that version, and a test run on that VM.

**Failing open.** Failing open means treating an error as a pass. An agent handles a timeout or an access error by reporting the product as compliant, "so users are not blocked". That turns every error into a pass. Instead, unknown must reach the policy engine as unknown, and the engine's rule for unknown must be written down and tested.`,
    verify: md`- **Keep a VM snapshot for each state** of each supported product: protection on, protection off, definitions stale, license expired, uninstalled with leftovers, and two products at once.
- **Compare the SDK's answer with other sources.** Check it against the product's own interface. On Windows, also check it against OS sources such as \`Get-MpComputerStatus\` and \`root\SecurityCenter2\`. \`Get-MpComputerStatus\` is a PowerShell command that prints Defender's own status, and \`root\SecurityCenter2\` is where Security Center lists registered products. The Windows lesson shows both.
- **Install new releases on a schedule.** Install new releases of widely used products and rerun detection, so a changed format is found before customers report it.
- **Measure how long a full posture check takes** on each image. An **image** is a saved VM setup, such as Windows 11 on an x64 processor.`,
    misconception: {
      claim: 'A posture check is an antivirus scan of the device.',
      correction: md`A posture check doesn't look for malware at all. It reads the state of the security software and settings: whether the antivirus is enabled and current, whether the firewall is on, whether the disk is encrypted, and whether patches are missing. That's why it's fast enough to run every time a device connects, and often again during the session.`,
    },
    recap: [
      md`OPSWAT describes OESIS as a cross-platform SDK covering thousands of third-party applications, with device compliance, vulnerability assessment, patch management and AppRemover. Endpoint security, NAC, ZTNA and SASE vendors embed it.`,
      md`A posture check turns detection results into a report, and a policy engine decides allow, quarantine or remediate.`,
      md`For an SDET, correctness means a matrix of products, versions and operating systems, three-valued results, speed and stability, all verified on real installations.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`Name the three decisions a policy engine can make from a posture report, and say what each means for the device.`,
        answer: md`Allow gives full access. Quarantine limits the device to a restricted part of the network, such as the update servers. Remediate tells the client what to fix, and then checks again. Don't confuse remediate with a block. It's a repair step that ends in a new check, often with quarantine while it runs.`,
      },
      {
        kind: 'scenario',
        question: md`A posture report says the firewall state is unknown, because the SDK lacked permission to read it. The rule says the firewall must be on. Should the device be allowed, and how would you test whatever the team decides?`,
        answer: md`That's a policy choice, and it must be made explicitly. Treating unknown as failing is called failing closed, and it's the safer default for security. Treating it as passing is failing open: it avoids blocking users, but it lets an unchecked device in. Either way, the SDK must report unknown. To test it, force the access error. Use a fake in unit tests, and on a real VM use a non-elevated run, which means a run without administrator rights. Then assert the engine's decision. What the SDK must never do is report "off" or "on" instead, because that hides the real problem from the policy.`,
      },
      {
        kind: 'transfer',
        question: md`A widely used antivirus ships a new major version that stores its definitions date in a new file. What breaks, and how would your team catch it before customers do?`,
        answer: md`Detection for that version can no longer read the date, so it reports unknown or a stale date. Compliant devices may then be quarantined. Or, with a fail-open bug, out-of-date devices may be allowed in. Catch it in two ways. Install new releases of major products on a schedule and run detection in the VM matrix. And alert when the share of unknown results for a product jumps. Unit tests with fakes won't catch it, because the fakes encode the old file layout and keep passing.`,
      },
    ],
    sources: [
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
      { title: 'NIST SP 800-207: Zero Trust Architecture', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' },
    ],
  },

  'domain-zero-trust': {
    minutes: 27,
    problem: md`Picture a company that protects its internal apps with a VPN. A **VPN**, or virtual private network, connects a laptop into the company network over an encrypted tunnel. Anyone who connects is treated as inside, and can reach every internal server.

Now an employee connects from a personal laptop. Its antivirus is switched off, and it's months behind on security updates. But the employee has a valid password and a correct MFA code, so the VPN lets them in. **MFA**, multi-factor authentication, asks for a second proof of identity, such as a code from a phone app.

If malware on that laptop is waiting for a way in, the VPN has just given it one. Zero trust asks the network to check the device as well as the user, for each resource, and to keep checking. A **resource** is anything a request reaches for: an app, a database, a file share.`,
    sections: [
      {
        title: 'From a trusted network to per-request decisions',
        body: md`In the **perimeter model**, a firewall guards the edge of the company network, and anything inside is trusted. A **firewall** filters network traffic. Think of a castle with a moat: once you're over the drawbridge, nobody checks you again. A VPN extends that inside to remote devices, like a private bridge over the moat.

The analogy breaks down in one way that matters. Inside a castle, people are mostly who they seem. Inside a network, any device could already be compromised, and the network can't tell.

That's the weakness. The perimeter model is weak against **lateral movement**. Once one device inside is compromised, an attacker can move from it to other systems, because the network trusts it.

**Zero trust** removes trust that comes from network location. NIST SP 800-207 is the US National Institute of Standards and Technology's reference on zero trust architecture. It describes zero trust as moving defenses from network perimeters to users, assets and resources.

One more word before NIST's list. A device's **posture** is its security state, such as whether its antivirus is on and its disk is encrypted.

NIST calls its core principles tenets, and among them are these:

- access to each resource is granted per session;
- access is decided by dynamic policy, meaning rules checked at the moment of each request, using who the user is, which application they want, the state of their device, and other signals such as location or unusual behavior;
- the organization monitors and measures the integrity and security posture of the devices it owns and those that connect to it.

In zero trust, being on the office Wi-Fi or connected to the VPN no longer grants access to a resource by itself.`,
      },
      {
        title: 'Who decides, and who enforces',
        body: md`So who makes these per-session decisions? NIST describes three logical components:

| Component | Job |
|---|---|
| **Policy engine** (PE) | Decides whether to grant this request, using policy and input signals |
| **Policy administrator** (PA) | Carries out the decision: sets up or tears down the session, for example by issuing a session token and instructing the enforcement point |
| **Policy enforcement point** (PEP) | Sits in the path between the device and the resource, and passes or blocks the traffic |

Together, the PE and the PA form the **policy decision point**. The PEP can be a gateway, a proxy or a software agent on the device. A **proxy** is a server that forwards traffic on the device's behalf. Here an **agent** means the product's own software installed on the device, not an AI agent.

What does the policy engine decide with? It takes input from several sources. NIST lists, among others:

- identity management;
- threat intelligence, which is information about current attacks;
- activity logs;
- a continuous diagnostics and mitigation (CDM) system, which reports the current state of devices, such as patch level and configuration.

An **endpoint** is a device a person uses, such as a laptop. An endpoint posture SDK such as OESIS fits into that list. It supplies the device-state input that tells the policy engine whether the antivirus is on and the disk is encrypted.`,
      },
      {
        title: 'Why the device matters, and its limits',
        body: md`Why isn't a strong login enough? Passwords can be stolen through fake login pages, and some of those pages capture MFA codes in real time too. And even a genuine login only shows who the person is. It says nothing about whether the laptop is patched, or already running malware that can use the person's valid session.

Device posture fills that gap. It describes the device itself, so it adds a second, independent signal.

**Endpoint compliance** means a device meets the organization's device policy: disk encrypted, antivirus on and current, firewall on, OS supported and patched. Posture can change after login, for example when a user turns off the firewall. So a zero trust design checks again during the session, on a timer or when the device reports a change.

Posture has limits, though, and it's worth being honest about them in an interview. It's reported by software running on the device, and a fully compromised device could lie. Products reduce this risk in a few ways:

- They protect their agent on the device from tampering.
- They sign their reports.
- In some designs, they use hardware such as a TPM. A **TPM**, or Trusted Platform Module, is a security chip that can sign measurements of the device's state.

For this reason, posture is one signal, combined with identity and behavior. Each grant is also kept as small as the task needs. That's called **least privilege**, and it means a wrong decision exposes less.`,
      },
    ],
    example: {
      title: 'Three requests to the HR app',
      steps: [
        md`**A contractor on a personal laptop.** The contractor signs in with a valid password and MFA, on a laptop whose disk is not encrypted, and requests the HR app. Policy says the HR app requires a company-managed, encrypted device. So the PE denies HR access. It does allow webmail in the browser, which the policy permits for unmanaged devices.`,
        md`**An employee on a managed laptop.** The posture report passes. The PE allows the request, and the PA issues a session for the HR app only. The PEP, an access gateway, passes traffic to that app and nothing else.`,
        md`**Twenty minutes later.** The employee's firewall is turned off. The client sends a new posture report, the PE re-evaluates, and the PA ends the HR session. The client tells the user to turn the firewall back on. When they do, the next check passes and access returns.`,
      ],
      result: md`Each decision combined identity, device state and the sensitivity of the resource. And the third request shows the decision changing when posture changed.

Now the close alternative, the VPN perimeter model. Both laptops get an address inside the network after login, and both can reach the HR app and every other internal server. The contractor's unencrypted laptop could then hold copies of HR data, and malware on either laptop could move laterally.`,
    },
    agentMistake: md`Suppose an agent writes the code that turns posture into a decision. It often fails open, which means an error becomes an allow:

\`\`\`python
def decide(posture) -> str:
    try:
        if posture.firewall_on and posture.av_running:
            return "allow"
        return "remediate"
    except Exception:      # SDK error, timeout, missing field
        return "allow"     # "don't block users"
\`\`\`

Every error now grants access. The same agent may also cache the decision for a day "for performance". Then a device that turns off its firewall keeps its access all day. Catch both by asking two questions in review: what happens when posture is unknown, and when is the decision checked again?`,
    verify: md`- **Test a decision table.** Write a table of every case and run one test per row. That's a parametrized test, like GoogleTest's \`TEST_P\`. Cover each identity, each posture state including unknown, and each resource.
- **Inject faults.** Make the posture call time out or return a missing field. Assert that the decision is the one the policy defines for unknown, never a silent allow.
- **Test re-evaluation.** Change posture during a session in a test environment, and assert that access is reduced within the agreed time.`,
    misconception: {
      claim: 'Zero trust is done once every user has MFA.',
      correction: md`MFA strengthens one signal: the user's identity. Zero trust also uses the device's state and the resource's sensitivity. It decides per session and per resource, and it re-evaluates as conditions change. NIST SP 800-207 describes an architecture built from several components and inputs, and MFA is one of those inputs.`,
    },
    recap: [
      md`Zero trust removes trust that comes from network location, and decides access per resource and per session.`,
      md`The policy engine decides, the policy administrator sets up or tears down the session, and the policy enforcement point passes or blocks the traffic.`,
      md`Device posture is a key input, because valid credentials can come from an unhealthy device. But posture is evidence rather than proof, so it's combined with other signals and checked again.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`In NIST SP 800-207 terms, which component decides whether a request is granted, and which one actually passes or blocks the traffic?`,
        answer: md`The policy engine decides. The policy enforcement point, sitting in the traffic path, passes or blocks. The policy administrator sits between them and turns the decision into a session. It's easy to think the enforcement point decides, because it's the part you see blocking traffic. But it only applies decisions made elsewhere.`,
      },
      {
        kind: 'scenario',
        question: md`A VPN vendor wants to check posture only once, at connect time, to save battery. What risk does that create, and what compromise would you propose?`,
        answer: md`Posture can change after connecting. A firewall gets turned off or protection is disabled, and the device keeps its access until it disconnects. Propose re-checking when the device reports a relevant change, plus a modest timer. Then measure the battery and CPU cost of one check, so the interval is chosen from data. Don't swing to the other extreme and check every few seconds. That costs battery and server load, and adds little safety over event-driven checks.`,
      },
      {
        kind: 'transfer',
        question: md`A hospital has medical devices that cannot run any agent, so there is no on-device posture. How can a zero trust design still handle them?`,
        answer: md`Treat their posture as unknown, and give them the least privilege that works. Restrict each device to the few resources it needs. Use network-side signals where possible, such as an inventory of known devices, their network behavior and device certificates. A device certificate is a signed credential that proves which device is talking. Then enforce through a gateway in front of those resources. Giving them broad access because they can't be checked gets it exactly backwards. It recreates the trusted inside that zero trust removes.`,
      },
    ],
    sources: [
      { title: 'NIST SP 800-207: Zero Trust Architecture', url: 'https://csrc.nist.gov/pubs/sp/800/207/final' },
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
    ],
  },

  'domain-opinion': {
    minutes: 26,
    problem: md`Near the end of the interview, someone on the OESIS team asks: "We are moving toward agentic AI. Where do agents fit in a team that ships a C++ SDK tested on many platforms?"

What would you say right now? A vague answer such as "AI makes us faster" sounds like every other candidate. A one-sided answer such as "agents can write everything" sounds careless at a security company. You need one clear view, backed by your own evidence, that still stands after two or three follow-up questions. This lesson builds that answer with you.`,
    sections: [
      {
        title: 'The shape of a defensible opinion',
        body: md`What makes an opinion hold up under questioning? It has four parts:

1. **Claim.** One sentence that someone could reasonably disagree with. "Agents are useful" is something nobody will argue with, so it tells the interviewer nothing.
2. **Evidence.** Something you saw yourself, with a number if you have one. Your own work is what separates you from candidates repeating articles.
3. **Tradeoff.** Where the claim stops being true, or what it costs. This shows judgment.
4. **Measurement.** What you would track to find out whether you're wrong. This shows you'd change your mind when the data says so.

Most candidates give a claim and a story, then stop. The tradeoff and the measurement are what make an answer sound like an engineer's.`,
      },
      {
        title: 'Your evidence from AnyPS5',
        body: md`Here's where your own work comes in. AnyPS5 is a C++ and Vulkan PS5 porting tool. Vulkan is a graphics programming interface.

On AnyPS5 you had 105 of 115 pull requests (PRs) merged, all produced through an AI coding-agent harness. An agent **harness** is the setup you build around a coding agent: the instructions it follows, the tools it may use and the checks its work must pass. The agent wrote most of the code. You designed the harness, chose the tasks and checked the results.

The lesson you can defend is this: writing code stopped being the slow part. Checking it became the slow part. Your harness reflected that:

- **Test first.** For a fix, a failing test had to exist before the change, so the agent's work had a fixed target.
- **Evidence in the PR.** Every PR has a Tested section, and performance claims came with numbers. In #11152, private memory per GiB mapped went from 30.9 MiB to 13.4 MiB, about 57% less.
- **Review.** Every PR needed a maintainer's time to read and merge, so reviewer time was the scarce resource.

One warning. Use only evidence you can explain three "why"s deep. If you can't explain why #11152 saved memory, choose a different example.`,
      },
      {
        title: 'From your evidence to their team',
        body: md`Now turn your evidence into a claim about their team. Here's one you can defend:

**Claim:** agents fit where their output can be verified cheaply and automatically. For an SDK tested on many platforms, the first investment is the verification pipeline, and the agent works inside it.

Where does that point agents?

- drafting GoogleTest and pytest cases from a written specification, which a person reviews;
- triaging nightly failures, which means sorting them by cause and urgency and deciding who looks at each, and summarizing logs;
- bisecting regressions, which means finding the commit that broke a test;
- first drafts of detection logic for a new product version, proven on a VM with that version installed. A **VM**, or virtual machine, is a whole computer simulated in software.

Where do people stay in charge? Public headers and the ABI, the logic that turns unknown into allow or deny, and anything that can't be tested on the real platform. The **ABI**, or application binary interface, is the binary layout that apps compiled against the SDK depend on. Break it, and apps built against the old SDK can fail with the new one until they're recompiled.

**Tradeoff:** the bottleneck moves to review time and test-matrix capacity. An agent that opens ten PRs a day doesn't help if the VM matrix can verify three.

**Measurements:** escaped defects, which are bugs found after release; review time per PR; the share of agent PRs merged without rework; the time from a vendor's new product release to verified detection; and the rate of flaky tests. A **flaky test** passes or fails at random on the same code.

**Model answer, about 75 seconds:**

> I think agents fit best where their output can be checked cheaply and automatically, so in an SDK team I would build the verification pipeline first and put the agent inside it. That comes from my own work. On AnyPS5 I had 105 pull requests merged through an agent harness I built. The agent wrote most of the code, and writing code stopped being the slow part. Verifying it became the slow part. So the harness required a failing test before each fix and evidence in every PR. In one PR, private memory per GiB mapped went from 30.9 to 13.4 MiB, and a test measured it. For OESIS, I would use agents to draft tests from specs, triage nightly logs and draft detection for new product versions, and each detection would have to pass on a VM with that version installed. I would keep people in charge of public headers and the allow-or-deny logic. The cost is that review and the test matrix become the bottleneck, so I would track escaped defects, review time per PR and rework rate, and widen agent use only if those hold.`,
      },
      {
        title: 'Handling pushback',
        body: md`The interviewer will push back. That's the point of the question. When they do, three moves work:

1. Agree with the part that is true.
2. Restate your claim more narrowly.
3. Offer a measurement.

Keep your view through the first push. Change it if they give you information you didn't have, and say what changed your mind.

| Pushback | Response |
|---|---|
| "Agents write subtle C++ bugs." | Agreed, which is why verification comes first: tests written before the change, sanitizers, which catch memory errors while the program runs, and a human reviewer. My claim is about where agents fit, inside those checks. |
| "You don't have much C++ experience." | True, and I am learning it properly. What the harness taught me is how to verify code I did not write, which is the core of the SDET job. |
| "Test-first is slower." | Per PR, yes. I would compare rework and escaped defects over a month before deciding. |
| "What would you do first?" | One bounded pilot: an agent drafts tests for one detection module from its spec, I review them, we run them on the VM matrix, and we compare them with human-written tests. |`,
      },
    ],
    example: {
      title: 'Building the answer step by step',
      steps: [
        md`**Draft the claim.** "AI makes teams faster." Nobody can disagree with it, and it says nothing about an SDK. So rewrite it to name where agents fit and what comes first: verification.`,
        md`**Pick evidence.** Use the AnyPS5 test-first rule and the measured result of #11152. Then check that you can answer "why" three times: why the memory dropped, why the test proves it, and why review accepted it.`,
        md`**Add the rest.** Add the tradeoff, which is review and matrix capacity, and the measurements: escaped defects, review time and rework rate. Say the answer aloud and time it. Aim for 60 to 90 seconds.`,
      ],
      result: md`The model answer takes about 75 seconds and survives every pushback in the table.

The close alternative, "agents can replace manual testing", fails at the first follow-up: "How does an agent prove detection works for an antivirus version that only exists on a real VM?" No reply to that keeps the claim intact.`,
    },
    agentMistake: md`If you ask an agent to write your opinion, expect a polished paragraph with none of your evidence in it. Typical signs are invented statistics such as "10x productivity", absolute claims such as "agents will replace testers", buzzwords, and no tradeoff. The agent doesn't know your PR numbers, and it may invent plausible ones. So check every number against your own PRs, and remove any sentence you can't defend through three "why"s.`,
    verify: md`- **Record yourself** giving the answer, and time it.
- **Rehearse the pushback.** Ask an agent to play a skeptical interviewer and push back three times, one question at a time. Practice the agree, narrow and measure pattern.
- **Label every sentence** of your answer as claim, evidence, tradeoff or measurement. Cut sentences that fit none.
- **Confirm every number** against the PR itself.`,
    misconception: {
      claim: 'Holding a strong opinion means never conceding a point.',
      correction: md`Conceding the part of a pushback that is true, while keeping a narrower version of your claim, shows judgment. Refusing to concede anything sounds rigid. Switching sides at the first push suggests you had no view at all. Change your view when you get new information, and say what changed it.`,
    },
    recap: [
      md`A defensible opinion has a claim, your own evidence, a tradeoff and a measurement.`,
      md`Your AnyPS5 evidence: with an agent harness, writing code became cheap and verification became the bottleneck.`,
      md`Under pushback, agree with what is true, narrow the claim, and offer a measurement.`,
    ],
    checks: [
      {
        kind: 'quick',
        question: md`What are the four parts of a defensible opinion, and which two do most candidates leave out?`,
        answer: md`Claim, evidence, tradeoff and measurement. Most candidates give a claim and a story, then stop, so the tradeoff and the measurement are missing: what the claim costs, and how they would find out they're wrong. Evidence is the tempting wrong pick, because almost everyone offers some story, even if it isn't their own.`,
      },
      {
        kind: 'scenario',
        question: md`The interviewer says: "Let agents write all the detection code, and SDETs just review it." How do you respond using this lesson's pattern?`,
        answer: md`Agree with the true part: agents can draft detection code quickly. Then narrow the claim. Review alone doesn't verify detection, because only a run on a VM with that product version installed proves it works, so the pipeline must include that run. Then offer a measurement: track how many agent-drafted detections pass on the real VM the first time, and escaped defects per release. Simply agreeing is the weakest move you could make. It drops your claim and skips the verification step that makes agent output safe to ship.`,
      },
      {
        kind: 'transfer',
        question: md`Use the same structure for a different question: "Should an SDET on a C++ SDK team learn C++ deeply?"`,
        answer: md`**Claim:** yes, deeply enough to read and review the code under test, because an SDET who can't read C++ can't spot an ABI break or undefined behavior, such as reading freed memory, in review. **Evidence:** explaining why each page cost about 480 bytes before #11152 required reading the C++ object layout, which a black-box test could not reveal, since it only sees inputs and outputs. **Tradeoff:** time spent on C++ is time not spent on test tooling, so go deep on reading and reviewing first, and writing later. **Measurement:** the share of your review comments that find real defects, and how often your tests catch regressions before merge. Listing pros and cons without picking a side is the nearest wrong approach, because that's a survey rather than an opinion.`,
      },
    ],
    sources: [
      { title: 'Your AnyPS5 pull requests', url: 'https://github.com/boykopovar/AnyPS5/pulls?q=author%3Athuanquang' },
      { title: 'OPSWAT: OESIS Framework', url: 'https://www.opswat.com/products/oesis-framework' },
    ],
  },
};
