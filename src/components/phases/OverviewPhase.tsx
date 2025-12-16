import React, { useState, useEffect, useRef } from 'react';
import { Card } from '../ui/card';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ChevronDown, ChevronRight, Edit2, Trash2, RefreshCw, Check } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '../ui/sheet';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '../ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import svgPaths from '../../imports/svg-7hg6d30srz';

interface OverviewPhaseProps {
  data: Record<string, any>;
  onDataChange: (data: Record<string, any>) => void;
  onComplete: () => void;
  onPrevious?: () => void;
  onAddAIContext?: (itemName: string) => void;
}

type ActionStatus = 'Not Started' | 'In Progress' | 'Completed' | 'On Hold';
type ActionPriority = 'High' | 'Medium' | 'Low';

interface DataSourceItem {
  id: string;
  title: string;
  status: ActionStatus;
  priority: ActionPriority;
  assignedTo: string;
  dueDate: string;
  description: string;
}

export function OverviewPhase({ data, onDataChange, onAddAIContext }: OverviewPhaseProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSources, setExpandedSources] = useState<Set<string>>(new Set());
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [editingSourceId, setEditingSourceId] = useState<string | null>(null);

  // Default actions for Washington state flood response
  const defaultActions: DataSourceItem[] = [
    {
      id: 'act1',
      title: 'Deploy sandbags to critical infrastructure locations',
      status: 'In Progress',
      priority: 'High',
      assignedTo: 'Operations Section - Field Teams',
      dueDate: new Date(Date.now() + 2 * 3600000).toISOString(),
      description: 'Deploy 50,000 sandbags to protect water treatment facilities, electrical substations, and critical infrastructure along Duwamish River, Georgetown, and South Park neighborhoods. Coordinate with Seattle Public Utilities and City Light.'
    },
    {
      id: 'act2',
      title: 'Establish evacuation routes and traffic control points',
      status: 'In Progress',
      priority: 'High',
      assignedTo: 'Seattle Police Department - Traffic Division',
      dueDate: new Date(Date.now() + 1 * 3600000).toISOString(),
      description: 'Set up traffic control points at key intersections along evacuation routes. Ensure emergency vehicle access to flood zones. Coordinate with SDOT for road closure signage and detour routing.'
    },
    {
      id: 'act3',
      title: 'Activate emergency shelters and warming centers',
      status: 'Completed',
      priority: 'High',
      assignedTo: 'Logistics Section - Shelter Team',
      dueDate: new Date(Date.now() - 1 * 3600000).toISOString(),
      description: 'Open and staff 8 emergency shelters across King County with capacity for 2,000 evacuees. Coordinate with Red Cross for supplies, cots, blankets, and meals. Ensure ADA accessibility and multi-lingual support.'
    },
    {
      id: 'act4',
      title: 'Conduct damage assessments in affected neighborhoods',
      status: 'In Progress',
      priority: 'Medium',
      assignedTo: 'Planning Section - Assessment Teams',
      dueDate: new Date(Date.now() + 4 * 3600000).toISOString(),
      description: 'Deploy damage assessment teams to Georgetown, South Park, and low-lying areas. Document infrastructure damage, residential impacts, and business disruptions. Provide preliminary damage estimates for FEMA reporting.'
    },
    {
      id: 'act5',
      title: 'Coordinate with utility companies for service restoration',
      status: 'In Progress',
      priority: 'High',
      assignedTo: 'Liaison Officer - Utility Coordination',
      dueDate: new Date(Date.now() + 6 * 3600000).toISOString(),
      description: 'Establish communication with Seattle City Light, PSE, Seattle Public Utilities for power restoration priorities. Monitor substation flooding and coordinate emergency generators for critical facilities.'
    },
    {
      id: 'act6',
      title: 'Issue public warnings through emergency alert systems',
      status: 'Completed',
      priority: 'High',
      assignedTo: 'Public Information Officer',
      dueDate: new Date(Date.now() - 2 * 3600000).toISOString(),
      description: 'Disseminate flood warnings and evacuation orders via WA Emergency Alert System, Wireless Emergency Alerts, social media, and local news partners. Provide multi-lingual emergency information to diverse communities.'
    },
    {
      id: 'act7',
      title: 'Deploy swift water rescue teams to standby positions',
      status: 'Completed',
      priority: 'High',
      assignedTo: 'Seattle Fire Department - Special Operations',
      dueDate: new Date(Date.now() - 30 * 60000).toISOString(),
      description: 'Position swift water rescue teams at strategic locations along Duwamish River and low-lying neighborhoods. Ensure all personnel have appropriate PPE, rescue equipment, and communication gear.'
    },
    {
      id: 'act8',
      title: 'Request FEMA assistance and activate EMAC resources',
      status: 'Not Started',
      priority: 'Medium',
      assignedTo: 'Incident Commander - WA EMD',
      dueDate: new Date(Date.now() + 12 * 3600000).toISOString(),
      description: 'Submit formal request for FEMA assistance under Stafford Act. Activate Emergency Management Assistance Compact for additional pumps, generators, and personnel from neighboring states if needed.'
    }
  ];

  const [dataSources, setDataSources] = useState<DataSourceItem[]>(
    data.dataSources || defaultActions
  );


  const [formData, setFormData] = useState<DataSourceItem>({
    id: '',
    title: '',
    status: 'Not Started',
    priority: 'Medium',
    assignedTo: '',
    dueDate: new Date().toISOString(),
    description: ''
  });

  const persist = (items: DataSourceItem[]) => {
    setDataSources(items);
    onDataChange({ ...data, dataSources: items });
  };

  const toggleSource = (id: string) => {
    setExpandedSources(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const openAddSource = () => {
    setEditingSourceId(null);
    setFormData({
      id: '',
      title: '',
      status: 'Not Started',
      priority: 'Medium',
      assignedTo: '',
      dueDate: new Date().toISOString(),
      description: ''
    });
    setIsSheetOpen(true);
  };

  const openEditSource = (id: string) => {
    const s = dataSources.find(x => x.id === id);
    if (!s) return;
    setEditingSourceId(id);
    setFormData({ ...s });
    setIsSheetOpen(true);
  };

  const deleteSource = (id: string) => {
    persist(dataSources.filter(s => s.id !== id));
  };

  const saveSource = () => {
    if (!formData.title || !formData.assignedTo) {
      return;
    }
    if (editingSourceId) {
      persist(dataSources.map(s => (s.id === editingSourceId ? { ...formData, id: editingSourceId } : s)));
    } else {
      const id = `${Date.now()}`;
      persist([...dataSources, { ...formData, id }]);
    }
    setIsSheetOpen(false);
    setEditingSourceId(null);
  };

  const filtered = dataSources.filter(s => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      s.title.toLowerCase().includes(search) ||
      s.assignedTo.toLowerCase().includes(search) ||
      s.status.toLowerCase().includes(search) ||
      s.priority.toLowerCase().includes(search)
    );
  });

  const getStatusColor = (status: ActionStatus) => {
    switch (status) {
      case 'Completed': return '#22c55e';
      case 'In Progress': return '#3B82F6';
      case 'Not Started': return '#6e757c';
      case 'On Hold': return '#F59E0B';
      default: return '#6e757c';
    }
  };

  const getPriorityColor = (priority: ActionPriority) => {
    switch (priority) {
      case 'High': return '#EF4444';
      case 'Medium': return '#F59E0B';
      case 'Low': return '#22c55e';
      default: return '#6e757c';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-[#222529] rounded-lg border border-[#6e757c] relative">
        <div className="flex items-center justify-between px-[13px] py-3 w-full border-b-2 border-border rounded-t-lg rounded-b-none">
          <div className="flex items-center gap-4">
            <p className="caption text-nowrap text-white whitespace-pre">Actions</p>
            <div className="relative h-[26px] w-[195px]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search"
                className="box-border w-full h-[26px] bg-transparent border border-[#6e757c] rounded-[4px] px-[26px] py-[3.25px] caption text-white placeholder:text-[#6e757c] focus:outline-none focus:border-accent"
              />
              <div className="absolute left-[8px] size-[11.375px] top-[7.44px] pointer-events-none">
                <svg className="block size-full" fill="none" preserveAspectRatio="none" viewBox="0 0 12 12">
                  <g>
                    <path d={svgPaths.p3a3bec00} stroke="#6E757C" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.710938" />
                    <path d={svgPaths.p380aaa80} stroke="#6E757C" strokeLinecap="round" strokeLinejoin="round" strokeWidth="0.710938" />
                  </g>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>


      {/* Actions List */}
      <div className="space-y-4">
        {filtered.map((source) => {
          const isExpanded = expandedSources.has(source.id);
          return (
            <div
              key={source.id}
              className="border border-border rounded-lg overflow-hidden"
              style={{ background: 'linear-gradient(90deg, rgba(2, 163, 254, 0.08) 0%, rgba(0, 0, 0, 0) 100%), linear-gradient(90deg, rgb(20, 23, 26) 0%, rgb(20, 23, 26) 100%)' }}
            >
              <div className={`p-3 ${isExpanded ? 'border-b border-border' : ''}`}>
                <div className="flex items-start justify-between">
                  <div
                    className="flex items-start gap-2 flex-1 cursor-pointer"
                    onClick={() => {
                      toggleSource(source.id);
                      if (onAddAIContext) {
                        onAddAIContext(source.title);
                      }
                    }}
                  >
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-white flex-shrink-0 mt-0.5" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-white flex-shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <span className="caption text-white">{source.title}</span>
                      {!isExpanded && (
                        <div className="flex items-center gap-3 mt-1">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getPriorityColor(source.priority) }} />
                            <span className="caption" style={{ color: getPriorityColor(source.priority) }}>{source.priority}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getStatusColor(source.status) }} />
                            <span className="caption" style={{ color: getStatusColor(source.status) }}>{source.status}</span>
                          </div>
                          <span className="caption text-white/70">{source.assignedTo}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {isExpanded && (
                <div className="p-4 space-y-4 bg-card/50">
                  {source.description && (
                    <div>
                      <label className="text-white mb-1 block">Description</label>
                      <p className="caption text-white">{source.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-white mb-1 block">Priority</label>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getPriorityColor(source.priority) }} />
                        <span className="caption text-white">{source.priority}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-white mb-1 block">Status</label>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: getStatusColor(source.status) }} />
                        <span className="caption text-white">{source.status}</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-white mb-1 block">Assigned To</label>
                      <p className="caption text-white">{source.assignedTo}</p>
                    </div>
                    <div>
                      <label className="text-white mb-1 block">Due Date</label>
                      <p className="caption text-white">{new Date(source.dueDate).toLocaleString('en-US', { 
                        year: 'numeric', 
                        month: '2-digit', 
                        day: '2-digit', 
                        hour: '2-digit', 
                        minute: '2-digit'
                      })}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add/Edit Action Side Panel */}
      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent side="right" className="w-full sm:max-w-[640px] bg-card overflow-y-auto px-6">
          <SheetHeader>
            <SheetTitle>{editingSourceId ? 'Edit Action' : 'Add Action'}</SheetTitle>
            <SheetDescription>
              {editingSourceId ? 'Update action details.' : 'Add a new action to track.'}
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-6 pb-6">
            <div className="space-y-2">
              <Label className="text-foreground">Title <span className="text-destructive">*</span></Label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="bg-input-background border-border" />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Priority</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value as ActionPriority })}>
                <SelectTrigger className="bg-input-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value as ActionStatus })}>
                <SelectTrigger className="bg-input-background border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Assigned To <span className="text-destructive">*</span></Label>
              <Input value={formData.assignedTo} onChange={(e) => setFormData({ ...formData, assignedTo: e.target.value })} className="bg-input-background border-border" placeholder="e.g., Operations Section - Field Teams" />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Due Date</Label>
              <Input 
                type="datetime-local" 
                value={formData.dueDate ? new Date(formData.dueDate).toISOString().slice(0, 16) : ''} 
                onChange={(e) => setFormData({ ...formData, dueDate: new Date(e.target.value).toISOString() })} 
                className="bg-input-background border-border" 
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="bg-input-background border-border min-h-[120px] resize-none" />
            </div>

            <div className="flex gap-3 pt-4">
              <Button onClick={saveSource} className="flex-1 bg-primary hover:bg-primary/90">{editingSourceId ? 'Update Action' : 'Add Action'}</Button>
              <Button onClick={() => setIsSheetOpen(false)} variant="outline" className="flex-1 border-border">Cancel</Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
