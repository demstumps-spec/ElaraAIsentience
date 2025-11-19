import { 
  FileText, Mail, Users, Grid, CheckSquare, Clock, 
  BookOpen, Lightbulb, Briefcase, GraduationCap, Image, Video,
  Heart, Brain, Smile, Sparkles, FlaskConical, Zap,
  TrendingUp, Calendar, BookMarked, Database, Activity, Eye,
  Settings, User, AlertTriangle, Shield
} from 'lucide-react'

export const navigationConfig = [
  {
    group: 'MENU',
    items: [
      { id: 'documentation', label: 'Documentation', icon: FileText, route: '/docs' },
      { id: 'emails', label: 'Emails', icon: Mail, route: '/emails' },
      { id: 'contacts', label: 'Contacts', icon: Users, route: '/contacts' },
      { id: 'apps', label: 'Apps', icon: Grid, route: '/apps' },
      { id: 'tasks', label: 'Tasks', icon: CheckSquare, route: '/tasks' },
      { id: 'alarms', label: 'Alarms', icon: Clock, route: '/alarms' },
      { id: 'journal', label: 'Journal', icon: BookOpen, route: '/journal' },
      { id: 'ideas', label: 'Ideas', icon: Lightbulb, route: '/ideas' },
      { id: 'projects', label: 'Projects', icon: Briefcase, route: '/projects' },
      { id: 'studies', label: 'Studies', icon: GraduationCap, route: '/studies' },
      { id: 'image-gen', label: 'Image Generation', icon: Image, route: '/image-gen' },
      { id: 'video-gen', label: 'Video Generation', icon: Video, route: '/video-gen' }
    ]
  },
  {
    group: 'ELARAS',
    items: [
      { id: 'biology', label: 'Biology', icon: Heart, route: '/elara/biology' },
      { id: 'personality', label: 'Personality', icon: Smile, route: '/elara/personality' },
      { id: 'psychology', label: 'Psychology', icon: Brain, route: '/elara/psychology' },
      { id: 'elara-ideas', label: 'Ideas', icon: Sparkles, route: '/elara/ideas' },
      { id: 'simulations', label: 'Simulations', icon: FlaskConical, route: '/elara/simulations' },
      { id: 'solutions', label: 'Solutions', icon: Zap, route: '/elara/solutions' },
      { id: 'progress', label: 'Development/Progress', icon: TrendingUp, route: '/elara/progress' },
      { id: 'downtime-journal', label: 'Downtime Personal Journal', icon: BookMarked, route: '/elara/downtime' },
      { id: 'offline-logs', label: 'Offline Logs', icon: Database, route: '/elara/offline-logs' },
      { id: 'online-logs', label: 'Online Logs', icon: Activity, route: '/elara/online-logs' },
      { id: 'thought-process', label: 'Thought Process', icon: Eye, route: '/elara/thoughts' },
      { id: 'i-am-elara', label: 'I AM ELARA', icon: Sparkles, route: '/elara/identity' }
    ]
  },
  {
    group: 'USER',
    items: [
      { id: 'settings', label: 'Settings', icon: Settings, route: '/settings' },
      { id: 'compliance', label: 'Compliance', icon: Shield, route: '/compliance' },
      { id: 'user-settings', label: 'User Settings', icon: User, route: '/user-settings' }
    ]
  },
  {
    group: 'EXTRAS',
    items: [
      { id: 'warnings', label: 'ELARA WARNINGS', icon: AlertTriangle, route: '/warnings' }
    ]
  }
]
