import React from 'react';
import { 
  Sparkles, 
  Bot, 
  Sigma, 
  Database, 
  Server, 
  FileCode, 
  BookOpen, 
  Layout, 
  Settings, 
  Plus,
  Play,
  Trash2,
  Save,
  Share2,
  RefreshCw,
  Cpu,
  MoreVertical,
  ArrowRight,
  FolderOpen,
  MonitorPlay,
  CheckCircle,
  X,
  Mic,
  FileText,
  Image as ImageIcon,
  Cloud,
  Key,
  Download,
  Upload,
  Globe,
  Command,
  Maximize,
  Shield,
  Lock,
  Eye,
  EyeOff,
  ShieldAlert,
  Activity,
  Wifi,
  WifiOff,
  Zap,
  ZapOff,
  Clock,
  Link2,
  Link2Off
} from 'lucide-react';

const icons = {
  Sparkles, Bot, Sigma, Database, Server, FileCode, BookOpen, Layout, Settings, Plus, Play, Trash2, Save, Share2, RefreshCw, Cpu, MoreVertical, ArrowRight, FolderOpen, MonitorPlay, CheckCircle, X, Mic, FileText, Image: ImageIcon,
  Cloud, Key, Download, Upload, Globe, Command, Maximize,
  Shield, Lock, Eye, EyeOff, ShieldAlert,
  Activity, Wifi, WifiOff, Zap, ZapOff, Clock, Link2, Link2Off
};

interface IconProps {
  name: string;
  className?: string;
  size?: number;
  style?: React.CSSProperties;
}

export const Icon: React.FC<IconProps> = ({ name, className, size = 20, style }) => {
  const LucideIcon = (icons as any)[name] || icons.Cpu;
  return <LucideIcon className={className} size={size} style={style} />;
};