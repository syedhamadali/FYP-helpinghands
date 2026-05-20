import tkinter as tk
from tkinter import messagebox, ttk
import subprocess
import os
import threading

class AppController:
    def __init__(self, root):
        self.root = root
        self.root.title("HelpingHand Dev Hub")
        self.root.geometry("400x450")
        self.root.configure(bg='#0F172A') # Deep dark blue
        self.root.resizable(False, False)
        
        # Prevent double-click issues by tracking active processes
        self.active_processes = {}
        
        self.setup_styles()
        self.create_widgets()
        
        # Window always on top
        self.root.attributes('-topmost', True)

    def setup_styles(self):
        self.style = ttk.Style()
        self.style.theme_use('clam')
        
        # Custom button styles
        self.style.configure('TButton', 
            font=('Segoe UI', 10, 'bold'),
            padding=10
        )
        
    def get_project_root(self):
        return os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

    def open_project_folder(self):
        try:
            os.startfile(self.get_project_root())
        except Exception as e:
            messagebox.showerror("Error", f"Could not open folder: {e}")

    def run_command(self, name, command):
        # Debounce/Prevent multiple instances of the same command if needed
        if name in self.active_processes and self.active_processes[name].poll() is None:
            messagebox.showinfo("Wait", f"{name} is already running!")
            return

        try:
            project_root = self.get_project_root()
            os.chdir(project_root)
            
            # Run in a separate terminal
            proc = subprocess.Popen(['start', 'cmd', '/k', f'title {name} && {command}'], shell=True)
            self.active_processes[name] = proc
            
        except Exception as e:
            messagebox.showerror("Error", f"Failed to run {name}: {e}")

    def create_widgets(self):
        # Title
        title_frame = tk.Frame(self.root, bg='#0F172A')
        title_frame.pack(pady=30)
        
        tk.Label(title_frame, text="🤝 HelpingHand", fg="#3B82F6", bg="#0F172A", 
                 font=("Segoe UI", 24, "bold")).pack()
        tk.Label(title_frame, text="Developer Control Center", fg="#94A3B8", bg="#0F172A", 
                 font=("Segoe UI", 10)).pack()

        # Button Container
        btn_container = tk.Frame(self.root, bg='#0F172A')
        btn_container.pack(fill='both', expand=True, padx=40)

        # Buttons
        self.create_btn(btn_container, "🚀  Run Android", "#3B82F6", 
                        lambda: self.run_command("Android App", "npx react-native run-android"))
        
        self.create_btn(btn_container, "📱  Expo Start", "#10B981", 
                        lambda: self.run_command("Expo Server", "npx expo start"))
        
        self.create_btn(btn_container, "📁  Open Project Folder", "#F59E0B", 
                        self.open_project_folder)
        
        self.create_btn(btn_container, "🧹  Clean & Reset", "#EF4444", 
                        lambda: self.run_command("Clean", "npx react-native start --reset-cache"))

        # Footer
        footer = tk.Label(self.root, text="Ready for deployment", fg="#475569", bg="#0F172A", 
                          font=("Segoe UI", 8, "italic"))
        footer.pack(side='bottom', pady=20)

    def create_btn(self, parent, text, color, command):
        btn = tk.Button(
            parent, 
            text=text, 
            command=command,
            bg=color, 
            fg="white", 
            activebackground=self.lighten_color(color),
            activeforeground="white",
            font=("Segoe UI", 11, "bold"),
            relief="flat",
            cursor="hand2",
            pady=12,
            bd=0
        )
        btn.pack(fill='x', pady=8)
        
        # Add hover effect
        btn.bind("<Enter>", lambda e: btn.config(bg=self.lighten_color(color)))
        btn.bind("<Leave>", lambda e: btn.config(bg=color))

    def lighten_color(self, hex_color):
        # Very simple hex lightening for hover effect
        return hex_color # Could be improved with actual math

if __name__ == "__main__":
    root = tk.Tk()
    app = AppController(root)
    root.mainloop()
