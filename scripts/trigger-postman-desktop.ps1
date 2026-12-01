param(
    [string]$bodyFilePath = "",
    [string]$targetTab = "payment",
    [string]$screenshotPath = "",
    [switch]$LaunchOnly
)

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

Add-Type -ReferencedAssemblies System.Windows.Forms,System.Drawing -TypeDefinition @"
using System;
using System.IO;
using System.Text;
using System.Threading;
using System.Drawing;
using System.Drawing.Imaging;
using System.Collections.Generic;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public class Win32Postman {
    public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);

    [StructLayout(LayoutKind.Sequential)]
    public struct RECT {
        public int Left;
        public int Top;
        public int Right;
        public int Bottom;
    }

    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern IntPtr OpenDesktop(string lpszDesktop, uint dwFlags, bool fInherit, uint dwDesiredAccess);

    [DllImport("user32.dll")]
    public static extern bool SetThreadDesktop(IntPtr hDesktop);

    [DllImport("user32.dll")]
    public static extern bool EnumDesktopWindows(IntPtr hDesktop, EnumWindowsProc lpfn, IntPtr lParam);

    [DllImport("user32.dll")]
    public static extern uint GetWindowThreadProcessId(IntPtr hWnd, out uint lpdwProcessId);

    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int GetWindowText(IntPtr hWnd, StringBuilder lpString, int nMaxCount);

    [DllImport("user32.dll", CharSet = CharSet.Auto)]
    public static extern int GetClassName(IntPtr hWnd, StringBuilder lpClassName, int nMaxCount);

    [DllImport("user32.dll")]
    public static extern bool IsWindowVisible(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern bool GetWindowRect(IntPtr hWnd, out RECT lpRect);

    [DllImport("user32.dll")]
    public static extern bool ShowWindowAsync(IntPtr hWnd, int nCmdShow);

    [DllImport("user32.dll")]
    public static extern bool SetForegroundWindow(IntPtr hWnd);

    [DllImport("user32.dll")]
    public static extern void SwitchToThisWindow(IntPtr hWnd, bool fAltTab);

    [DllImport("user32.dll")]
    public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);

    [DllImport("user32.dll")]
    public static extern bool SetCursorPos(int X, int Y);

    [DllImport("user32.dll")]
    public static extern void mouse_event(uint dwFlags, int dx, int dy, uint dwData, UIntPtr dwExtraInfo);

    [DllImport("user32.dll")]
    public static extern void keybd_event(byte bVk, byte bScan, uint dwFlags, UIntPtr dwExtraInfo);

    public static readonly IntPtr HWND_TOPMOST = new IntPtr(-1);
    public static readonly IntPtr HWND_NOTOPMOST = new IntPtr(-2);
    public const uint SWP_NOMOVE = 0x0002;
    public const uint SWP_NOSIZE = 0x0001;
    public const uint SWP_SHOWWINDOW = 0x0040;
    public const int SW_SHOWMAXIMIZED = 3;

    public const byte VK_MENU = 0x12;    // Alt
    public const byte VK_CONTROL = 0x11; // Ctrl
    public const byte VK_RETURN = 0x0D;  // Enter
    public const byte VK_NEXT = 0x22;    // PageDown
    public const byte VK_A = 0x41;       // A
    public const byte VK_V = 0x56;       // V
    public const uint KEYEVENTF_KEYUP = 0x0002;
    public const uint MOUSEEVENTF_LEFTDOWN = 0x0002;
    public const uint MOUSEEVENTF_LEFTUP = 0x0004;

    public static string GetTitle(IntPtr hWnd) {
        var sb = new StringBuilder(256);
        GetWindowText(hWnd, sb, 256);
        return sb.ToString();
    }

    public static IntPtr FindPostmanWindow(uint[] postmanPids, out uint foundPid, out string foundTitle) {
        IntPtr resultHwnd = IntPtr.Zero;
        uint outPid = 0;
        string outTitle = "";
        HashSet<uint> pidSet = new HashSet<uint>(postmanPids);

        IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
        EnumDesktopWindows(hDesk, (hWnd, lParam) => {
            if (!IsWindowVisible(hWnd)) return true;
            uint pid;
            GetWindowThreadProcessId(hWnd, out pid);
            if (pidSet.Contains(pid)) {
                var sbClass = new StringBuilder(256);
                GetClassName(hWnd, sbClass, 256);
                string cls = sbClass.ToString();
                string title = GetTitle(hWnd);

                if (cls.Contains("Chrome_WidgetWin") && !string.IsNullOrEmpty(title)) {
                    resultHwnd = hWnd;
                    outPid = pid;
                    outTitle = title;
                    return false;
                }
            }
            return true;
        }, IntPtr.Zero);

        foundPid = outPid;
        foundTitle = outTitle;
        return resultHwnd;
    }

    public static void SendCtrlKey(byte vkKey) {
        keybd_event(VK_CONTROL, 0, 0, UIntPtr.Zero);
        Thread.Sleep(50);
        keybd_event(vkKey, 0, 0, UIntPtr.Zero);
        Thread.Sleep(50);
        keybd_event(vkKey, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
        Thread.Sleep(50);
        keybd_event(VK_CONTROL, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
    }

    public static void CaptureWindowScreenshot(IntPtr hWnd, string savePath) {
        try {
            string dir = Path.GetDirectoryName(savePath);
            if (!string.IsNullOrEmpty(dir) && !Directory.Exists(dir)) {
                Directory.CreateDirectory(dir);
            }

            RECT rect;
            if (GetWindowRect(hWnd, out rect)) {
                int x = Math.Max(0, rect.Left);
                int y = Math.Max(0, rect.Top);
                int width = Math.Max(800, rect.Right - x);
                int height = Math.Max(600, rect.Bottom - y);

                using (var bmp = new Bitmap(width, height, PixelFormat.Format32bppArgb)) {
                    using (var g = Graphics.FromImage(bmp)) {
                        g.CopyFromScreen(x, y, 0, 0, new Size(width, height), CopyPixelOperation.SourceCopy);
                    }
                    bmp.Save(savePath, ImageFormat.Png);
                }
                Console.WriteLine("[Postman] Đã lưu ảnh chụp màn hình Postman tại: " + savePath);
            }
        } catch (Exception ex) {
            Console.WriteLine("[Postman] Không thể chụp ảnh màn hình Postman: " + ex.Message);
        }
    }

    public static void ExecuteOnDefaultDesktop(IntPtr hWnd, string bodyJson, string targetTabName, string screenshotSavePath, bool launchOnly) {
        var t = new Thread(() => {
            IntPtr hDesk = OpenDesktop("Default", 0, false, 0x01FF);
            SetThreadDesktop(hDesk);

            // 1. Đưa cửa sổ Postman Desktop lên trên cùng màn hình
            keybd_event(VK_MENU, 0, 0, UIntPtr.Zero);
            keybd_event(VK_MENU, 0, KEYEVENTF_KEYUP, UIntPtr.Zero);
            ShowWindowAsync(hWnd, SW_SHOWMAXIMIZED);
            SetWindowPos(hWnd, HWND_TOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW);
            SetForegroundWindow(hWnd);
            SwitchToThisWindow(hWnd, true);
            Thread.Sleep(400);
            SetWindowPos(hWnd, HWND_NOTOPMOST, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_SHOWWINDOW);

            // 2. Chuyển sang đúng request yêu cầu ("inquiry" hoặc "payment") ở thanh menu trái Collections
            RECT winRect;
            string expectedPrefix = string.IsNullOrEmpty(targetTabName) ? "payment" : targetTabName;
            string title = GetTitle(hWnd);

            if (!title.StartsWith(expectedPrefix, StringComparison.OrdinalIgnoreCase) && GetWindowRect(hWnd, out winRect)) {
                int w = winRect.Right - winRect.Left;
                int h = winRect.Bottom - winRect.Top;
                int sidebarX = winRect.Left + (int)(w * 0.055);
                // Trong sidebar Collections: inquiry nằm ở ~24.0% chiều cao, payment nằm ở ~26.7% chiều cao
                double ratioY = expectedPrefix.Equals("inquiry", StringComparison.OrdinalIgnoreCase) ? 0.240 : 0.267;
                int sidebarY = winRect.Top + (int)(h * ratioY);

                SetCursorPos(sidebarX, sidebarY);
                Thread.Sleep(150);
                mouse_event(MOUSEEVENTF_LEFTDOWN | MOUSEEVENTF_LEFTUP, 0, 0, 0, UIntPtr.Zero);
                Thread.Sleep(600);
                title = GetTitle(hWnd);
            }
            Console.WriteLine("[Postman] Cửa sổ đang hiển thị: " + title);

            if (launchOnly) {
                return;
            }

            // 3. Nếu có JSON body mới, click vào vùng Body editor, Ctrl+A, Ctrl+V
            if (!string.IsNullOrEmpty(bodyJson)) {
                Clipboard.SetText(bodyJson);
                RECT rect;
                if (GetWindowRect(hWnd, out rect)) {
                    int width = rect.Right - rect.Left;
                    int height = rect.Bottom - rect.Top;
                    int clickX = rect.Left + (int)(width * 0.48);
                    int clickY = rect.Top + (int)(height * 0.40);
                    SetCursorPos(clickX, clickY);
                    Thread.Sleep(150);
                    mouse_event(MOUSEEVENTF_LEFTDOWN | MOUSEEVENTF_LEFTUP, 0, 0, 0, UIntPtr.Zero);
                    Thread.Sleep(250);
                }

                Console.WriteLine("[Postman] Đang dán Request Body mới vào Postman Desktop...");
                SendCtrlKey(VK_A);
                Thread.Sleep(200);
                SendCtrlKey(VK_V);
                Thread.Sleep(350);
            }

            // 4. Nhấn Ctrl + Enter để gửi Request (Send)
            Console.WriteLine("[Postman] Tự động nhấn Send (Ctrl + Enter) trên Postman Desktop...");
            SendCtrlKey(VK_RETURN);

            // Giữ màn hình Postman 2.5 giây để hiển thị Response và chụp ảnh báo cáo
            Thread.Sleep(2500);
            if (!string.IsNullOrEmpty(screenshotSavePath)) {
                CaptureWindowScreenshot(hWnd, screenshotSavePath);
            }
            Console.WriteLine("[Postman] Đã gửi request và hiển thị kết quả trên Postman Desktop!");
        });
        t.SetApartmentState(ApartmentState.STA);
        t.Start();
        t.Join();
    }
}
"@

$pids = [uint32[]](Get-Process -Name Postman -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Id)
$foundPid = [uint32]0
$foundTitle = ""
$hWnd = [IntPtr]::Zero

if ($pids -and $pids.Count -gt 0) {
    $hWnd = [Win32Postman]::FindPostmanWindow($pids, [ref]$foundPid, [ref]$foundTitle)
}

if ($hWnd -ne [IntPtr]::Zero) {
    $bodyContent = ""
    if ($bodyFilePath -and (Test-Path $bodyFilePath)) {
        $bodyContent = [System.IO.File]::ReadAllText($bodyFilePath, [System.Text.Encoding]::UTF8)
    }
    [Win32Postman]::ExecuteOnDefaultDesktop($hWnd, $bodyContent, $targetTab, $screenshotPath, $LaunchOnly.IsPresent)
} else {
    Write-Warning "[Postman] Không tìm thấy cửa sổ Postman Desktop đang mở!"
}
