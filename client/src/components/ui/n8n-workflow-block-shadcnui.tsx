import { useState, useCallback, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Play,
  Mail,
  Database,
  Brain,
  Filter,
  Globe,
  MessageSquare,
  Zap,
  GripVertical,
  X,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface WorkflowNode {
  id: string;
  type: string;
  label: string;
  x: number;
  y: number;
  icon: keyof typeof NODE_ICONS;
  color: string;
  description: string;
}

interface Connection {
  from: string;
  to: string;
}

const NODE_ICONS = {
  play: Play,
  mail: Mail,
  database: Database,
  brain: Brain,
  filter: Filter,
  globe: Globe,
  message: MessageSquare,
  zap: Zap,
};

const NODE_TEMPLATES: { label: string; icon: keyof typeof NODE_ICONS; color: string; description: string }[] = [
  { label: "HTTP Request", icon: "globe", color: "bg-blue-500", description: "Send HTTP request" },
  { label: "AI Agent", icon: "brain", color: "bg-purple-500", description: "Process with AI" },
  { label: "Filter", icon: "filter", color: "bg-amber-500", description: "Filter data" },
  { label: "Database", icon: "database", color: "bg-emerald-500", description: "Query database" },
  { label: "Email", icon: "mail", color: "bg-rose-500", description: "Send email" },
  { label: "Webhook", icon: "zap", color: "bg-orange-500", description: "Trigger webhook" },
  { label: "Chat", icon: "message", color: "bg-cyan-500", description: "Send message" },
];

const INITIAL_NODES: WorkflowNode[] = [
  { id: "trigger", type: "trigger", label: "Trigger", x: 60, y: 200, icon: "play", color: "bg-teal-500", description: "Start workflow" },
  { id: "ai-classify", type: "process", label: "AI Classify", x: 300, y: 120, icon: "brain", color: "bg-purple-500", description: "Classify with AI" },
  { id: "filter", type: "process", label: "Filter", x: 300, y: 300, icon: "filter", color: "bg-amber-500", description: "Filter results" },
  { id: "db-lookup", type: "process", label: "DB Lookup", x: 540, y: 120, icon: "database", color: "bg-emerald-500", description: "Query records" },
  { id: "notify", type: "action", label: "Notify", x: 540, y: 300, icon: "mail", color: "bg-rose-500", description: "Send alert" },
  { id: "webhook", type: "action", label: "Webhook", x: 780, y: 200, icon: "zap", color: "bg-orange-500", description: "Post result" },
];

const INITIAL_CONNECTIONS: Connection[] = [
  { from: "trigger", to: "ai-classify" },
  { from: "trigger", to: "filter" },
  { from: "ai-classify", to: "db-lookup" },
  { from: "filter", to: "notify" },
  { from: "db-lookup", to: "webhook" },
  { from: "notify", to: "webhook" },
];

const NODE_WIDTH = 180;
const NODE_HEIGHT = 72;

function ConnectionLine({ from, to, nodes }: { from: string; to: string; nodes: WorkflowNode[] }) {
  const fromNode = nodes.find((n) => n.id === from);
  const toNode = nodes.find((n) => n.id === to);
  if (!fromNode || !toNode) return null;

  const x1 = fromNode.x + NODE_WIDTH;
  const y1 = fromNode.y + NODE_HEIGHT / 2;
  const x2 = toNode.x;
  const y2 = toNode.y + NODE_HEIGHT / 2;
  const cx1 = x1 + (x2 - x1) * 0.5;
  const cx2 = x2 - (x2 - x1) * 0.5;

  const pathD = `M ${x1} ${y1} C ${cx1} ${y1}, ${cx2} ${y2}, ${x2} ${y2}`;

  return (
    <g>
      <path d={pathD} stroke="currentColor" className="text-slate-300 dark:text-slate-600" strokeWidth={2} fill="none" />
      <motion.circle
        r={3}
        fill="currentColor"
        className="text-teal-500"
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        style={{ offsetPath: `path('${pathD}')` }}
      />
    </g>
  );
}

function DraggableNode({
  node,
  onDrag,
  onRemove,
  isSelected,
  onSelect,
}: {
  node: WorkflowNode;
  onDrag: (id: string, x: number, y: number) => void;
  onRemove: (id: string) => void;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const Icon = NODE_ICONS[node.icon] || Zap;
  const dragRef = useRef<{ startX: number; startY: number; nodeX: number; nodeY: number } | null>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.stopPropagation();
      onSelect(node.id);
      dragRef.current = { startX: e.clientX, startY: e.clientY, nodeX: node.x, nodeY: node.y };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    },
    [node.id, node.x, node.y, onSelect]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent) => {
      if (!dragRef.current) return;
      const dx = e.clientX - dragRef.current.startX;
      const dy = e.clientY - dragRef.current.startY;
      onDrag(node.id, dragRef.current.nodeX + dx, dragRef.current.nodeY + dy);
    },
    [node.id, onDrag]
  );

  const handlePointerUp = useCallback(() => {
    dragRef.current = null;
  }, []);

  return (
    <motion.div
      ref={nodeRef}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className={`absolute select-none cursor-grab active:cursor-grabbing group`}
      style={{ left: node.x, top: node.y, width: NODE_WIDTH }}
      data-testid={`workflow-node-${node.id}`}
    >
      <Card
        className={`border-2 transition-colors shadow-md ${
          isSelected
            ? "border-teal-500 shadow-teal-500/20"
            : "border-slate-200 dark:border-slate-700 hover:border-teal-400"
        }`}
      >
        <CardContent className="p-3 flex items-center gap-3">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            className="touch-none flex items-center gap-2 flex-1 min-w-0"
          >
            <GripVertical className="w-3.5 h-3.5 text-slate-400 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className={`w-8 h-8 rounded-lg ${node.color} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">{node.label}</div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">{node.description}</div>
            </div>
          </div>
          {node.type !== "trigger" && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemove(node.id);
              }}
              data-testid={`remove-node-${node.id}`}
              className="opacity-0 group-hover:opacity-100 transition-opacity w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </CardContent>
      </Card>
      <div className="absolute left-0 top-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800" />
      <div className="absolute right-0 top-1/2 translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full border-2 border-teal-500 bg-white dark:bg-slate-800" />
    </motion.div>
  );
}

export function N8nWorkflowBlock() {
  const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_NODES);
  const [connections, setConnections] = useState<Connection[]>(INITIAL_CONNECTIONS);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  const handleDrag = useCallback((id: string, x: number, y: number) => {
    setNodes((prev) => prev.map((n) => (n.id === id ? { ...n, x: Math.max(0, x), y: Math.max(0, y) } : n)));
  }, []);

  const handleRemoveNode = useCallback(
    (id: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== id));
      setConnections((prev) => prev.filter((c) => c.from !== id && c.to !== id));
      if (selectedNodeId === id) setSelectedNodeId(null);
    },
    [selectedNodeId]
  );

  const handleAddNode = useCallback(
    (template: (typeof NODE_TEMPLATES)[number]) => {
      const id = `node-${Date.now()}`;
      const maxX = nodes.reduce((max, n) => Math.max(max, n.x), 0);
      const newNode: WorkflowNode = {
        id,
        type: "process",
        label: template.label,
        x: maxX + 240,
        y: 160 + Math.random() * 120,
        icon: template.icon,
        color: template.color,
        description: template.description,
      };
      setNodes((prev) => [...prev, newNode]);

      if (nodes.length > 0) {
        const lastNode = nodes[nodes.length - 1];
        setConnections((prev) => [...prev, { from: lastNode.id, to: id }]);
      }

      setShowAddMenu(false);
      setSelectedNodeId(id);
    },
    [nodes]
  );

  const handleCanvasClick = useCallback(() => {
    setSelectedNodeId(null);
    setShowAddMenu(false);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowAddMenu(false);
        setSelectedNodeId(null);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden" data-testid="workflow-builder">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <h2 className="font-display font-bold text-lg text-slate-900 dark:text-slate-100 tracking-wide uppercase">
            AI Automation
          </h2>
          <Badge variant="secondary" className="text-xs" data-testid="badge-node-count">
            {nodes.length} nodes
          </Badge>
          <Badge variant="outline" className="text-xs" data-testid="badge-connection-count">
            {connections.length} connections
          </Badge>
        </div>
        <div className="relative">
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setShowAddMenu(!showAddMenu);
            }}
            data-testid="button-add-node"
            className="gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Add Node
          </Button>
          {showAddMenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl z-50 py-1"
              data-testid="add-node-menu"
            >
              {NODE_TEMPLATES.map((template) => {
                const Icon = NODE_ICONS[template.icon];
                return (
                  <button
                    key={template.label}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleAddNode(template);
                    }}
                    data-testid={`add-node-${template.label.toLowerCase().replace(/\s+/g, "-")}`}
                    className="w-full flex items-center gap-3 px-3 py-2 hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-left"
                  >
                    <div className={`w-7 h-7 rounded-md ${template.color} flex items-center justify-center`}>
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-900 dark:text-slate-100">{template.label}</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">{template.description}</div>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 ml-auto" />
                  </button>
                );
              })}
            </motion.div>
          )}
        </div>
      </div>

      <div
        ref={canvasRef}
        className="flex-1 relative overflow-auto bg-slate-50 dark:bg-slate-900"
        onClick={handleCanvasClick}
        data-testid="workflow-canvas"
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(148,163,184,0.2) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: 1200, minHeight: 600 }}>
          {connections.map((conn) => (
            <ConnectionLine key={`${conn.from}-${conn.to}`} from={conn.from} to={conn.to} nodes={nodes} />
          ))}
        </svg>

        <div className="relative" style={{ minWidth: 1200, minHeight: 600 }}>
          {nodes.map((node) => (
            <DraggableNode
              key={node.id}
              node={node}
              onDrag={handleDrag}
              onRemove={handleRemoveNode}
              isSelected={selectedNodeId === node.id}
              onSelect={setSelectedNodeId}
            />
          ))}
        </div>
      </div>

      <div className="px-4 py-2 border-t border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm flex items-center justify-between text-xs text-slate-500 dark:text-slate-400" data-testid="workflow-footer">
        <span>{nodes.length} nodes &middot; {connections.length} connections</span>
        <span>Drag nodes to reposition &middot; Click + to add</span>
      </div>
    </div>
  );
}
