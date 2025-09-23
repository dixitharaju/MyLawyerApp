import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Search, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import BottomNav from "@/components/bottom-nav";

interface LegalCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface LegalArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  categoryId: string;
  createdAt: string;
}

interface FaqItem {
  id: string;
  question: string;
  answer: string;
  tags?: string[];
}

// Curated FAQs related to Indian law (static, safe to render client-side)
const INDIAN_FAQS: FaqItem[] = [
  {
    id: "faq-001",
    question: "What is an FIR and how do I file it?",
    answer:
      "An FIR (First Information Report) is a written document prepared by the police when they receive information about a cognizable offence. You can file it at the nearest police station. If refused, you can approach the Superintendent of Police or file a complaint before the Magistrate under Section 156(3) CrPC.",
    tags: ["criminal", "police", "FIR", "CrPC"],
  },
  {
    id: "faq-002",
    question: "What are my rights on arrest in India?",
    answer:
      "You have the right to be informed of the grounds of arrest, the right to inform a relative/friend, the right to consult a lawyer, the right to be produced before a Magistrate within 24 hours, and protection from self-incrimination (Article 20(3) of the Constitution).",
    tags: ["arrest", "rights", "constitution", "criminal"],
  },
  {
    id: "faq-003",
    question: "Is registration of marriage mandatory?",
    answer:
      "While personal laws vary, the Supreme Court encourages registration of all marriages. Many states mandate it through rules. Registration provides legal proof and simplifies processes like visa, insurance, and inheritance.",
    tags: ["family", "marriage"],
  },
  {
    id: "faq-004",
    question: "What is anticipatory bail?",
    answer:
      "Anticipatory bail (Section 438 CrPC) is a direction to release a person on bail in the event of arrest, granted by the Sessions Court or High Court when the person apprehends arrest for a non-bailable offence.",
    tags: ["bail", "CrPC", "criminal"],
  },
  {
    id: "faq-005",
    question: "How do I file a consumer complaint?",
    answer:
      "Under the Consumer Protection Act, you can file complaints online via the E‑Daakhil portal or before the appropriate Consumer Commission based on value of goods/services and compensation claimed. Keep invoices, communications, and evidence ready.",
    tags: ["consumer", "complaint"],
  },
  {
    id: "faq-006",
    question: "What is the limitation period for filing civil suits?",
    answer:
      "The Limitation Act, 1963 prescribes different periods depending on the cause of action (e.g., 3 years for most contract claims from the date the right accrues). Always consult specifics as exceptions and acknowledgements can extend time.",
    tags: ["civil", "limitation"],
  },
  {
    id: "faq-007",
    question: "Can tenants be evicted without due process?",
    answer:
      "No. Eviction generally requires due process under applicable Rent Control laws or Transfer of Property Act, with notice and a decree/order from a competent court/authority, except in limited contractual scenarios.",
    tags: ["property", "tenancy"],
  },
  {
    id: "faq-008",
    question: "How are electronic contracts treated in India?",
    answer:
      "Electronic contracts are valid under the Information Technology Act, 2000, provided essential elements of a contract are met (offer, acceptance, consideration, intention). Digital/e‑sign can be used subject to IT Act and e‑Sign rules.",
    tags: ["IT Act", "contract", "e-sign"],
  },
];

export default function LegalLibrary() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const { data: categories } = useQuery<LegalCategory[]>({
    queryKey: ["/api/legal/categories"],
  });

  const { data: articles } = useQuery<LegalArticle[]>({
    queryKey: searchQuery ? ["/api/legal/articles", { search: searchQuery }] : ["/api/legal/articles"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // The query will automatically refetch with the new search term
  };

  return (
    <div className="mobile-container">
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="bg-white p-4 border-b border-gray-200 flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setLocation("/")}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </Button>
          <h2 className="text-xl font-semibold text-gray-800">Legal Library</h2>
        </div>

        <main className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Search Bar */}
          <Card className="shadow-sm">
            <CardContent className="p-4">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search legal topics..."
                  className="pl-10"
                />
              </form>
            </CardContent>
          </Card>

          {!searchQuery && (
            <>
              {/* Legal Categories */}
              <Card className="shadow-sm">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">Legal Categories</h3>
                  <div className="space-y-2">
                    {categories?.map((category) => (
                      <div
                        key={category.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center space-x-3">
                          <i className={`${category.icon} text-primary`} />
                          <div>
                            <span className="text-gray-800 font-medium">{category.name}</span>
                            <p className="text-sm text-gray-600">{category.description}</p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-gray-400" />
                      </div>
                    )) || (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Loading categories...</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Articles */}
              <Card className="shadow-sm">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-gray-800 mb-3">Recent Articles</h3>
                  <div className="space-y-3">
                    {articles?.slice(0, 5).map((article) => (
                      <div key={article.id} className="border-l-4 border-primary pl-4">
                        <h4 className="font-medium text-gray-800">{article.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{article.summary}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(article.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    )) || (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Loading articles...</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Search Results */}
          {searchQuery && (
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3">
                  Search Results for "{searchQuery}"
                </h3>
                <div className="space-y-6">
                  {/* Article matches */}
                  <div className="space-y-3">
                    {articles?.map((article) => (
                      <div key={article.id} className="border-l-4 border-primary pl-4">
                        <h4 className="font-medium text-gray-800">{article.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{article.summary}</p>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(article.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    )) || (
                      <div className="text-center py-8">
                        <p className="text-gray-500">Searching...</p>
                      </div>
                    )}
                    {articles?.length === 0 && (
                      <div className="text-center py-8">
                        <p className="text-gray-500">No articles found for "{searchQuery}"</p>
                      </div>
                    )}
                  </div>

                  {/* FAQ matches */}
                  <div className="space-y-3">
                    {INDIAN_FAQS.filter((f) =>
                      (f.question + " " + f.answer + " " + (f.tags || []).join(" "))
                        .toLowerCase()
                        .includes(searchQuery.toLowerCase())
                    ).map((faq) => (
                      <div key={faq.id} className="border-l-4 border-indigo-500 pl-4">
                        <h4 className="font-medium text-gray-800">{faq.question}</h4>
                        <p className="text-sm text-gray-600 mt-1">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* FAQs (default view) */}
          {!searchQuery && (
            <Card className="shadow-sm">
              <CardContent className="p-4">
                <h3 className="font-semibold text-gray-800 mb-3">Indian Law FAQs</h3>
                <div className="space-y-3">
                  {INDIAN_FAQS.slice(0, 6).map((faq) => (
                    <div key={faq.id} className="border-l-4 border-indigo-500 pl-4">
                      <h4 className="font-medium text-gray-800">{faq.question}</h4>
                      <p className="text-sm text-gray-600 mt-1">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </main>

        <BottomNav activeTab="legal" />
      </div>
    </div>
  );
}
