import subprocess
import threading
import tkinter as tk
from tkinter import scrolledtext, filedialog, messagebox
import os
from pathlib import Path
import datetime

ROOT = Path(__file__).parent
LOG_DIR = ROOT / "logs"
LOG_DIR.mkdir(exist_ok=True)

class DevConsole(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Dev Console")
        self.geometry("900x600")
        self.proc = None
        self.create_widgets()
        self.poll_log_thread = None

    def create_widgets(self):
        top = tk.Frame(self)
        top.pack(fill=tk.X, padx=8, pady=4)

        tk.Button(top, text="Open Project", command=self.open_project).pack(side=tk.LEFT, padx=4)
        tk.Button(top, text="Run dev", command=self.run_dev).pack(side=tk.LEFT, padx=4)
        tk.Button(top, text="Stop dev", command=self.stop_dev).pack(side=tk.LEFT, padx=4)
        tk.Button(top, text="Refresh log", command=self.load_latest_log).pack(side=tk.LEFT, padx=4)

        self.status = tk.Label(self, text="Idle", anchor="w")
        self.status.pack(fill=tk.X, padx=8, pady=2)

        self.log_view = scrolledtext.ScrolledText(self, wrap=tk.NONE, height=30)
        self.log_view.pack(fill=tk.BOTH, expand=True, padx=8, pady=4)
        self.log_view.configure(font=("Consolas", 9))

    def open_project(self):
        os.startfile(ROOT)

    def run_dev(self):
        if self.proc and self.proc.poll() is None:
            messagebox.showinfo("Already running", "npm run dev уже запущен")
            return
        log_file = LOG_DIR / f"tk-dev-{datetime.datetime.now():%Y-%m-%d_%H-%M-%S}.log"
        self.status.config(text=f"Starting... log: {log_file}")
        def target():
            with open(log_file, "w", encoding="utf-8", errors="ignore") as lf:
                self.proc = subprocess.Popen(
                    ["npm", "run", "dev"],
                    cwd=ROOT,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.STDOUT,
                    text=True,
                    bufsize=1,
                    universal_newlines=True,
                )
                for line in self.proc.stdout:
                    lf.write(line)
                    lf.flush()
                self.proc.wait()
        threading.Thread(target=target, daemon=True).start()
        self.load_latest_log()

    def stop_dev(self):
        if self.proc and self.proc.poll() is None:
            self.proc.terminate()
            self.status.config(text="Stopping dev...")
        else:
            messagebox.showinfo("Not running", "npm run dev не запущен")

    def load_latest_log(self):
        logs = sorted(LOG_DIR.glob("*.log"), reverse=True)
        if not logs:
            self.log_view.delete(1.0, tk.END)
            self.log_view.insert(tk.END, "Нет логов. Запустите Run dev.\n")
            return
        latest = logs[0]
        try:
            data = latest.read_text(encoding="utf-8", errors="ignore")
        except Exception as e:
            data = f"Ошибка чтения лога: {e}"
        self.log_view.delete(1.0, tk.END)
        self.log_view.insert(tk.END, data)
        self.status.config(text=f"Log: {latest.name}")

if __name__ == "__main__":
    app = DevConsole()
    app.mainloop()
