import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Users, CheckCircle, Activity, TrendingUp, Upload, Search, Download } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminPanel() {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContentType, setSelectedContentType] = useState("");

  // Fetch admin metrics
  const { data: metrics = {} } = useQuery({
    queryKey: ["/api/admin/metrics"],
  });

  // Fetch all users
  const { data: users = [] } = useQuery({
    queryKey: ["/api/admin/users"],
  });

  // Fetch student progress data
  const { data: progressData = [] } = useQuery({
    queryKey: ["/api/admin/progress"],
  });

  if (user?.role !== "admin" && user?.role !== "teacher") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Access Denied</h2>
          <p className="text-muted-foreground">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  // Filter students for display
  const students = users.filter(u => u.role === "student");
  const filteredStudents = students.filter(student =>
    student.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.lastName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-xl text-muted-foreground">Monitor student progress and manage learning content</p>
        </div>

        {/* Tabs Navigation */}
        <Tabs defaultValue="progress" className="space-y-8">
          <TabsList className="grid w-full lg:w-auto lg:grid-cols-3">
            <TabsTrigger value="progress" data-testid="tab-progress">Student Progress</TabsTrigger>
            <TabsTrigger value="content" data-testid="tab-content">Content Management</TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Student Progress Tab */}
          <TabsContent value="progress" className="space-y-8">
            {/* Overview Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="hover-elevate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.totalStudents || 0}</div>
                  <p className="text-xs text-chart-2">+12 this week</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Completion</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.avgCompletion || 0}%</div>
                  <p className="text-xs text-chart-2">+3% this week</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Sessions</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.activeSessions || 0}</div>
                  <p className="text-xs text-chart-4">Right now</p>
                </CardContent>
              </Card>

              <Card className="hover-elevate">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Avg. Score</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{metrics.avgScore || 0}</div>
                  <p className="text-xs text-chart-2">+1.2 this week</p>
                </CardContent>
              </Card>
            </div>

            {/* Student Progress Table */}
            <Card className="hover-elevate">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Student Progress Reports</CardTitle>
                  <div className="flex space-x-3">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                      <Input 
                        placeholder="Search students..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                        data-testid="input-search-students"
                      />
                    </div>
                    <Button variant="outline" className="hover-elevate" data-testid="button-export">
                      <Download className="w-4 h-4 mr-2" />
                      Export
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left p-4 font-medium text-muted-foreground">Student</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Progress</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Avg. Score</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Streak</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Last Active</th>
                        <th className="text-left p-4 font-medium text-muted-foreground">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredStudents.map((student, index) => (
                        <tr key={student.id} className="hover:bg-muted/50">
                          <td className="p-4">
                            <div className="flex items-center space-x-3">
                              <Avatar>
                                <AvatarFallback className="bg-gradient-to-br from-chart-2 to-chart-3 text-white font-semibold">
                                  {student.firstName[0]}{student.lastName[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="font-medium text-foreground">
                                  {student.firstName} {student.lastName}
                                </div>
                                <div className="text-sm text-muted-foreground">{student.grade}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center space-x-2">
                              <Progress value={75 + index * 5} className="flex-1" />
                              <span className="text-sm font-medium">{75 + index * 5}%</span>
                            </div>
                          </td>
                          <td className="p-4">
                            <span className="font-medium text-foreground">
                              {(85 + index * 2).toFixed(1)}
                            </span>
                          </td>
                          <td className="p-4">
                            <Badge variant="secondary" className="bg-chart-4/10 text-chart-4 border-chart-4/20">
                              {Math.floor(Math.random() * 10) + 3} days
                            </Badge>
                          </td>
                          <td className="p-4">
                            <span className="text-muted-foreground">
                              {Math.floor(Math.random() * 5) + 1} hours ago
                            </span>
                          </td>
                          <td className="p-4">
                            <Button variant="link" className="p-0 h-auto text-primary hover:text-primary/80" data-testid="button-view-details">
                              View Details
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content Management Tab */}
          <TabsContent value="content" className="space-y-8">
            <Card className="hover-elevate">
              <CardHeader>
                <CardTitle>Upload Learning Materials</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Upload New Content</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Content Type</label>
                        <Select value={selectedContentType} onValueChange={setSelectedContentType} data-testid="select-content-type">
                          <SelectTrigger>
                            <SelectValue placeholder="Select content type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="story">Interactive Story</SelectItem>
                            <SelectItem value="quiz">Math Quiz</SelectItem>
                            <SelectItem value="lesson">Science Lesson</SelectItem>
                            <SelectItem value="exercise">Reading Exercise</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Title</label>
                        <Input placeholder="Enter content title..." data-testid="input-content-title" />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                        <Textarea rows={3} placeholder="Enter content description..." data-testid="textarea-content-description" />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-foreground mb-2">File Upload</label>
                        <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary transition-colors cursor-pointer hover-elevate">
                          <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">Drag and drop files here, or click to browse</p>
                          <p className="text-sm text-muted-foreground mt-2">Supports PDF, Images, Audio, Video</p>
                        </div>
                      </div>
                      
                      <Button className="w-full hover-elevate" data-testid="button-upload-content">
                        Upload Content
                      </Button>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-4">Recent Uploads</h3>
                    <div className="space-y-3">
                      {[
                        { title: "Ocean Adventure Story", type: "Interactive Story" },
                        { title: "Multiplication Mastery", type: "Math Quiz" },
                        { title: "Solar System Explorer", type: "Science Lesson" },
                      ].map((upload, index) => (
                        <div key={index} className="flex items-center justify-between p-4 bg-muted rounded-xl hover-elevate">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                              <Upload className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium text-foreground">{upload.title}</p>
                              <p className="text-sm text-muted-foreground">{upload.type}</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="ghost" size="icon" className="hover-elevate h-8 w-8" data-testid="button-edit-content">
                              <Upload className="w-4 h-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="hover-elevate h-8 w-8 text-destructive hover:text-destructive" data-testid="button-delete-content">
                              <X className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-8">
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="hover-elevate">
                <CardHeader>
                  <CardTitle>Learning Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Mathematics</span>
                      <span className="text-sm text-muted-foreground">85%</span>
                    </div>
                    <Progress value={85} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Science</span>
                      <span className="text-sm text-muted-foreground">78%</span>
                    </div>
                    <Progress value={78} />
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Reading</span>
                      <span className="text-sm text-muted-foreground">92%</span>
                    </div>
                    <Progress value={92} />
                  </div>
                </CardContent>
              </Card>

              <Card className="hover-elevate">
                <CardHeader>
                  <CardTitle>Popular Content</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { title: "Fun with Fractions", engagement: "95%", subject: "Math" },
                      { title: "Journey to Mars", engagement: "88%", subject: "Science" },
                      { title: "Magic Forest Adventure", engagement: "91%", subject: "Reading" },
                    ].map((content, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div>
                          <p className="font-medium text-foreground">{content.title}</p>
                          <p className="text-sm text-muted-foreground">{content.subject}</p>
                        </div>
                        <Badge variant="secondary" className="bg-chart-2/10 text-chart-2 border-chart-2/20">
                          {content.engagement}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
