import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Scale, 
  Users, 
  FileText, 
  MessageSquare, 
  BookOpen, 
  Settings,
  ArrowRight,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Complaint {
  id: string;
  userId: string;
  complaintNumber: string;
  type: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
  };
}

export default function LawyerDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0
  });
  
  // Redirect to home if user is not a lawyer
  useEffect(() => {
    const userRole = sessionStorage.getItem('userRole');
    const userId = sessionStorage.getItem('userId');
    
    if (!userId || !userRole) {
      window.location.href = '/login?role=lawyer';
      return;
    }
    
    if (userRole !== 'lawyer') {
      window.location.href = '/profile';
      return;
    }
  }, []);

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      setIsLoading(true);
      
      // Get the user ID from session storage
      const userId = sessionStorage.getItem('userId');
      
      // Add the Authorization header with the user ID as a Bearer token
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (userId) {
        headers['Authorization'] = `Bearer ${userId}`;
      }
      
      const response = await fetch('/api/lawyer/complaints', {
        headers
      });
      
      if (response.ok) {
        const data = await response.json();
        setComplaints(data);
        
        // Calculate stats
        const stats = {
          total: data.length,
          pending: data.filter((c: Complaint) => c.status === 'pending').length,
          inProgress: data.filter((c: Complaint) => c.status === 'in_progress').length,
          resolved: data.filter((c: Complaint) => c.status === 'resolved').length
        };
        setStats(stats);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch complaints');
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load complaints",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (complaintId: string, newStatus: string) => {
    try {
      // Get the user ID from session storage
      const userId = sessionStorage.getItem('userId');
      
      // Add the Authorization header with the user ID as a Bearer token
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
      };
      
      if (userId) {
        headers['Authorization'] = `Bearer ${userId}`;
      }
      
      const response = await fetch(`/api/lawyer/complaints/${complaintId}/status`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        toast({
          title: "Success",
          description: "Complaint status updated successfully",
        });
        // If starting work, navigate to chat
        if (newStatus === 'in_progress') {
          // Give backend a moment to create conversation, then go to chat
          setTimeout(() => {
            window.location.href = '/lawyer-chat';
          }, 300);
        } else {
          fetchComplaints();
        }
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update status');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update complaint status",
        variant: "destructive",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" />Pending</Badge>;
      case 'in_progress':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800"><AlertCircle className="w-3 h-3 mr-1" />In Progress</Badge>;
      case 'resolved':
        return <Badge variant="secondary" className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" />Resolved</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Priority badges removed per design request

  return (
          <div className="mobile-container">
      <div className="h-screen flex flex-col bg-gradient-to-br from-indigo-50 via-sky-50 to-emerald-50">
        {/* Header */}
        <header className="bg-gradient-to-r from-indigo-600 to-violet-600 text-white px-4 py-4 shadow-md">
          <div className="flex items-center justify-between max-w-md mx-auto w-full">
            <div>
              <div className="w-10 h-10 rounded-xl overflow-hidden bg-white/20 backdrop-blur flex items-center justify-center">
                <img src="/mylawyer_pp.png" alt="Logo" className="w-10 h-10 object-cover" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setIsChatOpen(!isChatOpen)}
                className="p-2 text-white hover:text-white/90 relative"
              >
                <MessageSquare className="w-6 h-6" />
                {isChatOpen && (
                  <span className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full"></span>
                )}
              </Button>
              <Button
                onClick={() => setLocation('/lawyer-setting')}
                className="p-2 text-white hover:text-white/90"
              >
                <Settings className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </header>
        
        {/* Chat Drawer */}
        {isChatOpen && (
          <div className="fixed inset-0 bg-black/20 z-40" onClick={() => setIsChatOpen(false)}>
            <div 
              className="fixed right-0 top-0 bottom-0 w-80 bg-white shadow-lg z-50"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-4 border-b flex items-center justify-between">
                <h2 className="font-semibold">Recent Chats</h2>
                <Button variant="ghost" size="sm" onClick={() => setIsChatOpen(false)}>
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="overflow-y-auto h-full p-4">
                {/* Chat list will go here */}
              </div>
            </div>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 max-w-md mx-auto w-full">
          {/* Lawyer Profile Card */}
          {user && (
            <Card className="mb-6 overflow-hidden bg-white/90 backdrop-blur-md shadow-lg border-0">
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-violet-600 rounded-full flex items-center justify-center">
                    {user.profileImageUrl ? (
                      <img 
                        src={user.profileImageUrl} 
                        alt="Profile" 
                        className="w-14 h-14 rounded-full object-cover mx-auto"
                      />
                    ) : (
                      <Scale className="w-10 h-10 text-white mx-auto" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {user.firstName && user.lastName 
                        ? `${user.firstName} ${user.lastName}`
                        : user.email || "Lawyer"}
                    </h3>
                    <div className="flex items-center space-x-2 mb-1">
                      <Badge className="bg-emerald-100 text-emerald-800">Lawyer</Badge>
                      {user.isVerified !== undefined && (
                        user.isVerified ? 
                          <Badge className="bg-emerald-100 text-emerald-800">✓ Verified</Badge> :
                          <Badge className="bg-amber-100 text-amber-800">⏳ Pending Verification</Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{user.specialization || "General Practice"}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Stats Cards */}
          {/* Lawyer Details Card */}
          {user && (
            <Card className="mb-4">
              <CardHeader>
                <CardTitle className="text-lg">Lawyer Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-gray-500">Email</p>
                    <p className="text-sm font-medium">{user.email}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Phone</p>
                    <p className="text-sm font-medium">{user.phoneNumber || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Specialization</p>
                    <p className="text-sm font-medium">{user.specialization || 'General Practice'}</p>
                  </div>
                  <div>
                     <p className="text-xs text-gray-500">Bar Number</p>
                     <p className="text-sm font-medium">{user.barNumber || 'Not provided'}</p>
                   </div>
                   <div>
                     <p className="text-xs text-gray-500">Experience</p>
                     <p className="text-sm font-medium">{user.experience ? `${user.experience} years` : 'Not provided'}</p>
                   </div>
                   <div className="col-span-2">
                     <p className="text-xs text-gray-500">Address</p>
                     <p className="text-sm font-medium">{user.address || 'Not provided'}</p>
                   </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Card className="p-4 bg-white/90 backdrop-blur-md border-0 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Total Cases</p>
                  <p className="text-xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 bg-white/90 backdrop-blur-md border-0 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Pending</p>
                  <p className="text-xl font-bold text-amber-600">{stats.pending}</p>
                </div>
                <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 bg-white/90 backdrop-blur-md border-0 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">In Progress</p>
                  <p className="text-xl font-bold text-indigo-600">{stats.inProgress}</p>
                </div>
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-indigo-600" />
                </div>
              </div>
            </Card>
            <Card className="p-4 bg-white/90 backdrop-blur-md border-0 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-600">Resolved</p>
                  <p className="text-xl font-bold text-green-600">{stats.resolved}</p>
                </div>
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              <TabsTrigger value="pending" className="text-xs">Pending</TabsTrigger>
              <TabsTrigger value="in_progress" className="text-xs">Active</TabsTrigger>
              <TabsTrigger value="resolved" className="text-xs">Resolved</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="space-y-3">
              {isLoading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto"></div>
                  <p className="text-sm text-gray-600 mt-2">Loading complaints...</p>
                </div>
              ) : complaints.length === 0 ? (
                <Card className="p-6 text-center bg-white/90 backdrop-blur-md border-0">
                  <FileText className="w-12 h-12 text-indigo-400 mx-auto mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Complaints Yet</h3>
                  <p className="text-sm text-gray-600">When users file complaints, they will appear here.</p>
                </Card>
              ) : (
                complaints.map((complaint) => (
                  <Card key={complaint.id} className="p-4 bg-white/90 backdrop-blur-md border-0">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-gray-900">{complaint.subject}</h3>
                            {getStatusBadge(complaint.status)}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{complaint.description.substring(0, 100)}...</p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500">
                            <span>#{complaint.complaintNumber}</span>
                            <span>•</span>
                            <span>{complaint.type}</span>
                            <span>•</span>
                            <span>{new Date(complaint.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      {complaint.status === 'pending' && (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(complaint.id, 'in_progress')}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                          >
                            Start Working
                          </Button>
                        </div>
                      )}
                      
                      {complaint.status === 'in_progress' && (
                        <div className="flex space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleStatusUpdate(complaint.id, 'pending')}
                            className="flex-1"
                          >
                            Pause
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleStatusUpdate(complaint.id, 'resolved')}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                          >
                            Mark Resolved
                          </Button>
                        </div>
                      )}
                    </div>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="pending" className="space-y-3">
              {complaints.filter(c => c.status === 'pending').map((complaint) => (
                <Card key={complaint.id} className="p-4 bg-white/90 backdrop-blur-md border-0">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{complaint.subject}</h3>
                          {getStatusBadge(complaint.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{complaint.description.substring(0, 100)}...</p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>#{complaint.complaintNumber}</span>
                          <span>•</span>
                          <span>{complaint.type}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleStatusUpdate(complaint.id, 'in_progress')}
                      className="w-full bg-indigo-600 hover:bg-indigo-700"
                    >
                      Start Working
                    </Button>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="in_progress" className="space-y-3">
              {complaints.filter(c => c.status === 'in_progress').map((complaint) => (
                <Card key={complaint.id} className="p-4 bg-white/90 backdrop-blur-md border-0">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{complaint.subject}</h3>
                          {getStatusBadge(complaint.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{complaint.description.substring(0, 100)}...</p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>#{complaint.complaintNumber}</span>
                          <span>•</span>
                          <span>{complaint.type}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(complaint.id, 'pending')}
                        className="flex-1"
                      >
                        Pause
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(complaint.id, 'resolved')}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      >
                        Mark Resolved
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="resolved" className="space-y-3">
              {complaints.filter(c => c.status === 'resolved').map((complaint) => (
                <Card key={complaint.id} className="p-4 bg-white/90 backdrop-blur-md border-0">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-gray-900">{complaint.subject}</h3>
                          {getStatusBadge(complaint.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{complaint.description.substring(0, 100)}...</p>
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <span>#{complaint.complaintNumber}</span>
                          <span>•</span>
                          <span>{complaint.type}</span>
                          <span>•</span>
                          <span>Resolved: {new Date(complaint.updatedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </main>

        {/* Bottom Navigation */}
        <nav className="px-4 py-2 bg-white border-t border-gray-200">
          <div className="flex items-center justify-around max-w-md mx-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = "/lawyer-dashboard"}
              className="flex flex-col items-center space-y-1 p-2 text-indigo-600"
            >
              <Users className="w-5 h-5" />
              <span className="text-xs">Home</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = "/lawyer-chat"}
              className="flex flex-col items-center space-y-1 p-2"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-xs">Chat</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.location.href = "/lawyer-setting"}
              className="flex flex-col items-center space-y-1 p-2"
            >
              <Settings className="w-5 h-5" />
              <span className="text-xs">Settings</span>
            </Button>
          </div>
        </nav>
      </div>
    </div>
  );
}