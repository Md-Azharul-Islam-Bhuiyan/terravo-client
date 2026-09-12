'use client'

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Topbar from "@/components/common/Topbar";
import Navbar from "@/components/common/Navbar";
import Footer from "@/components/common/Footer";
import BackToTop from "@/components/common/BackToTop";
import Breadcrumb from "@/components/common/Breadcrumb";
import PageTransition from "@/components/common/PageTransition";
import {
  FaCalendarAlt,
  FaClock,
  FaUser,
  FaFacebookF,
  FaTwitter,
  FaLinkedinIn,
  FaArrowLeft,
  FaQuoteLeft,
  FaCheckCircle,
  FaPaperPlane,
  FaTrash,
  FaEdit,
  FaTimes,
  FaCheck,
} from "react-icons/fa";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/context/AuthContext";
import { useRequireAuth } from "@/lib/hooks/useRequireAuth";
import { Api } from "@/lib/api/apiClient";

interface BlogDetailPageProps {
  postId: string;
}

interface BlogCommentItem {
  id: number;
  blogPostId?: number;
  userId?: string;
  author: string;
  avatar: string;
  date: string;
  comment: string;
  createdAt?: string;
  updatedAt?: string;
}

const BlogDetailPage: React.FC<BlogDetailPageProps> = ({ postId }) => {
  const { t } = useTranslation();
  const { user, isAuthenticated } = useAuth();
  const { requireAuth } = useRequireAuth();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [commentName, setCommentName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [commentSuccess, setCommentSuccess] = useState(false);
  const [commentError, setCommentError] = useState("");

  // Edit Comment State
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [updatingComment, setUpdatingComment] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<BlogCommentItem | null>(null);
  const [deletingComment, setDeletingComment] = useState(false);


  useEffect(() => {
    async function loadPost() {
      const apiPost = await Api.getBlogById(Number(postId));
      if (apiPost) {
        setPost(apiPost);
      }
      setLoading(false);
    }
    loadPost();
  }, [postId]);

  useEffect(() => {
    if (isAuthenticated && user?.name) {
      setCommentName(user.name);
    }
  }, [isAuthenticated, user]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      requireAuth(() => {});
      return;
    }
    if (!commentText.trim() || submitting) return;

    requireAuth(async () => {
      setSubmitting(true);
      setCommentError("");

      const author = commentName.trim() || user?.name || "Passionate Traveler";
      const avatar =
        user?.avatar ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(author)}`;

      try {
        const res = await Api.addBlogComment(Number(postId), {
          author,
          comment: commentText.trim(),
          avatar,
        });

        const formattedDate = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        const newComment: BlogCommentItem = res || {
          id: Date.now(),
          userId: user?.id,
          author,
          avatar,
          date: formattedDate,
          comment: commentText.trim(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setPost((prev: any) => ({
          ...prev,
          comments: [newComment, ...(prev?.comments || [])],
        }));

        setCommentText("");
        if (!isAuthenticated) setCommentName("");
        setCommentSuccess(true);
        setTimeout(() => setCommentSuccess(false), 4000);
      } catch (err: any) {
        setCommentError(err?.message || "Failed to post comment. Please try again.");
      } finally {
        setSubmitting(false);
      }
    });
  };

  const handleStartEdit = (comment: BlogCommentItem) => {
    requireAuth(() => {
      setEditingCommentId(comment.id);
      setEditCommentText(comment.comment);
    });
  };

  const handleCancelEdit = () => {
    setEditingCommentId(null);
    setEditCommentText("");
  };

  const handleSaveEdit = async (commentId: number) => {
    if (!editCommentText.trim() || updatingComment) return;

    requireAuth(async () => {
      setUpdatingComment(true);
      const originalComments = post?.comments;
      try {
        const updated = await Api.updateBlogComment(commentId, editCommentText.trim());
        setPost((prev: any) => ({
          ...prev,
          comments: (prev?.comments || []).map((c: BlogCommentItem) =>
            c.id === commentId
              ? {
                  ...c,
                  comment: editCommentText.trim(),
                  updatedAt: updated?.updatedAt || new Date().toISOString(),
                }
              : c,
          ),
        }));
        setEditingCommentId(null);
        setEditCommentText("");
      } catch (err: any) {
        // Revert state if error
        setPost((prev: any) => ({ ...prev, comments: originalComments }));
        alert(err?.message || "Failed to update comment. You may not be authorized.");
      } finally {
        setUpdatingComment(false);
      }
    });
  };

  const handleConfirmDelete = async () => {
    if (!commentToDelete) return;
    const targetId = commentToDelete.id;

    requireAuth(async () => {
      setDeletingComment(true);
      const originalComments = post?.comments;

      // Optimistic delete
      setPost((prev: any) => ({
        ...prev,
        comments: (prev?.comments || []).filter((c: BlogCommentItem) => c.id !== targetId),
      }));

      try {
        await Api.deleteBlogComment(targetId);
        setCommentToDelete(null);
      } catch (err: any) {
        // Revert state on failure
        setPost((prev: any) => ({ ...prev, comments: originalComments }));
        alert(err?.message || "Failed to delete comment. You may not be authorized.");
      } finally {
        setDeletingComment(false);
      }
    });
  };

  return (
    <PageTransition>
      <div id="main-content" className="min-h-screen bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
        <Topbar />
        <Navbar />

        {loading ? (
          /* Loading Skeleton */
          <div className="flex-1 py-16 px-4 lg:px-8 max-w-4xl mx-auto w-full">
            <div className="animate-pulse space-y-8">
              <div className="flex items-center gap-4 justify-center">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-16"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-24"></div>
              </div>
              <div className="h-12 bg-slate-200 dark:bg-slate-800 rounded w-3/4 mx-auto"></div>
              <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded w-1/2 mx-auto"></div>
              <div className="h-[400px] bg-slate-200 dark:bg-slate-800 rounded-3xl"></div>
              <div className="space-y-4">
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-full"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-5/6"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-4/6"></div>
              </div>
            </div>
          </div>
        ) : !post ? (
          /* Not Found */
          <div className="flex-1 flex items-center justify-center py-20">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Blog Post Not Found</h2>
              <Link href="/blog" className="text-blue-500 hover:text-blue-600 font-semibold">
                Back to Stories
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Breadcrumb Navigation */}
            <div className="bg-slate-100/60 dark:bg-slate-900/60 border-b border-slate-200/80 dark:border-slate-800/80 py-3.5 px-4 lg:px-8">
              <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0 pr-4">
                  <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: 'Blog', href: '/blog' }, { label: post.title }]} />
                </div>
                <Link
                  href="/blog"
                  className="flex-shrink-0 flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-xl shadow-sm transition-all"
                >
                  <FaArrowLeft size={10} />
                  <span>All Stories</span>
                </Link>
              </div>
            </div>

            {/* Article Main Container */}
            <main className="flex-1 max-w-4xl mx-auto px-4 lg:px-8 py-12 w-full">
              {/* Category Badge & Title */}
              <div className="text-center max-w-3xl mx-auto mb-10">
                <div className="inline-block px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-500 text-xs font-bold uppercase tracking-widest mb-4">
                  {post.category}
                </div>
                <h1 className="text-3xl sm:text-5xl font-black text-gray-900 dark:text-white tracking-tight leading-tight mb-6">
                  {post.title}
                </h1>
                {post.subtitle && (
                  <p className="text-slate-600 dark:text-slate-400 text-base sm:text-lg leading-relaxed mb-6 font-light">
                    {post.subtitle}
                  </p>
                )}

                {/* Meta Details */}
                <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 dark:text-slate-400 font-medium">
                  <span className="flex items-center gap-2">
                    <FaUser className="text-blue-500" />
                    {post.author}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-2">
                    <FaCalendarAlt className="text-blue-500" />
                    {post.date}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-2">
                    <FaClock className="text-blue-500" />
                    {post.readTime}
                  </span>
                </div>
              </div>

              {/* Main Banner Image */}
              <div className="relative h-[320px] sm:h-[480px] w-full rounded-3xl overflow-hidden shadow-2xl mb-12 border border-slate-200 dark:border-slate-800">
                <img
                  src={post.image}
                  alt={post.title}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=compress&cs=tinysrgb&w=1200";
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Excerpt Quote Card */}
              {post.excerpt && (
                <div className="bg-slate-100 dark:bg-slate-900 border-l-4 border-blue-500 p-6 sm:p-8 rounded-2xl mb-12 flex gap-4 items-start shadow-md">
                  <FaQuoteLeft className="text-blue-500 text-2xl flex-shrink-0 mt-1 opacity-70" />
                  <p className="text-slate-800 dark:text-slate-200 text-base sm:text-lg italic font-medium leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>
              )}

              {/* Article Content Paragraphs */}
              <div className="space-y-6 text-slate-700 dark:text-slate-300 text-base sm:text-lg leading-relaxed font-light">
                {post.content && post.content.length > 0 ? (
                  post.content.map((paragraph: string, idx: number) => {
                    if (paragraph.startsWith('1.') || paragraph.startsWith('2.') || paragraph.startsWith('3.') || paragraph.startsWith('4.')) {
                      return (
                        <h3 key={idx} className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white pt-4 pb-1">
                          {paragraph}
                        </h3>
                      );
                    }
                    if (paragraph.includes('Strategy') || paragraph.includes('Checklist') || paragraph.includes('Tips') || paragraph.includes('Important:')) {
                      return (
                        <h4 key={idx} className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white pt-3">
                          {paragraph}
                        </h4>
                      );
                    }
                    return <p key={idx}>{paragraph}</p>;
                  })
                ) : (
                  <p>
                    Embarking on this journey reveals pristine landscapes, vibrant local culture, and breathtaking natural wonders. Make sure to travel responsibly and immerse yourself fully in the beauty of your destination.
                  </p>
                )}
              </div>

              {/* Author Bio Card */}
              {post.authorBio && (
                <div className="mt-16 p-6 sm:p-8 bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-3xl flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                  <img
                    src={post.authorImage || post.image}
                    alt={post.author}
                    className="w-20 h-20 rounded-full object-cover border-2 border-blue-500 flex-shrink-0 shadow-lg"
                  />
                  <div>
                    <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                      <h4 className="text-base font-bold text-gray-900 dark:text-white">{post.author}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">Author</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-light mb-4">
                      {post.authorBio}
                    </p>
                    <div className="flex items-center justify-center sm:justify-start gap-3">
                      <button aria-label="Share on Facebook" className="w-8 h-8 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-blue-600 transition-all">
                        <FaFacebookF size={12} />
                      </button>
                      <button aria-label="Share on Twitter" className="w-8 h-8 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-sky-500 transition-all">
                        <FaTwitter size={12} />
                      </button>
                      <button aria-label="Share on LinkedIn" className="w-8 h-8 rounded-lg bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white hover:bg-blue-700 transition-all">
                        <FaLinkedinIn size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Comments Section */}
              <section className="mt-16 pt-12 border-t border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-8">
                  <h3 className="text-2xl font-black text-gray-900 dark:text-white">
                    Comments ({post.comments?.length || 0})
                  </h3>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Join the discussion
                  </span>
                </div>

                {/* Comment Form */}
                <form onSubmit={handlePostComment} className="bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 rounded-3xl mb-10 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">Leave a Comment</h4>
                    {isAuthenticated && user && (
                      <span className="text-xs text-blue-500 font-semibold">
                        Posting as {user.name}
                      </span>
                    )}
                  </div>

                  {!isAuthenticated && (
                    <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-2xl flex items-center justify-between gap-3">
                      <span>Please sign in to join the discussion and leave a comment.</span>
                      <button
                        type="button"
                        onClick={() => requireAuth(() => {})}
                        className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-sm flex-shrink-0"
                      >
                        Sign In
                      </button>
                    </div>
                  )}

                  <div>
                    <input
                      type="text"
                      placeholder={isAuthenticated ? "Your Name (e.g. Alex Rivera)" : "Please sign in to comment"}
                      value={commentName}
                      readOnly={!isAuthenticated}
                      onClick={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onFocus={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onChange={(e) => setCommentName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
                    />
                  </div>
                  <div>
                    <textarea
                      rows={3}
                      placeholder={isAuthenticated ? "Share your thoughts, experiences, or questions on this story..." : "Please sign in to join the discussion and leave a comment..."}
                      value={commentText}
                      readOnly={!isAuthenticated}
                      onClick={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onFocus={() => {
                        if (!isAuthenticated) requireAuth(() => {});
                      }}
                      onChange={(e) => setCommentText(e.target.value)}
                      className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-3 text-xs text-gray-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all cursor-pointer"
                    />
                  </div>

                  {commentError && (
                    <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-semibold rounded-xl">
                      {commentError}
                    </div>
                  )}

                  {commentSuccess && (
                    <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs font-semibold rounded-xl flex items-center gap-2">
                      <FaCheckCircle className="text-emerald-500 flex-shrink-0" />
                      <span>Thank you! Your comment was posted successfully.</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-lg shadow-blue-600/30 hover:scale-105 active:scale-95 transition-all disabled:opacity-60"
                  >
                    <span>
                      {submitting
                        ? "Posting..."
                        : isAuthenticated
                        ? "Post Comment"
                        : "Sign In to Comment"}
                    </span>
                    <FaPaperPlane size={10} />
                  </button>
                </form>

                {/* Comments List */}
                <div className="space-y-4">
                  {post.comments && post.comments.length > 0 ? (
                    post.comments.map((c: BlogCommentItem) => (
                      <div
                        key={c.id}
                        className="p-5 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800/80 rounded-2xl flex gap-4 shadow-sm group hover:border-blue-500/40 transition-all"
                      >
                        <img
                          src={c.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(c.author)}`}
                          alt={c.author}
                          className="w-10 h-10 rounded-full object-cover border border-slate-300 dark:border-slate-700 flex-shrink-0 shadow-sm"
                        />
                        <div className="flex-1 min-w-0">
                          {(() => {
                            const isOwner = Boolean(
                              isAuthenticated && user?.id && c.userId && String(c.userId) === String(user.id)
                            );
                            const isEdited = Boolean(
                              c.updatedAt &&
                              c.createdAt &&
                              new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime() > 2000
                            );

                            return (
                              <>
                                <div className="flex items-center justify-between mb-1.5">
                                  <div className="flex items-center gap-2">
                                    <h5 className="text-xs font-bold text-gray-900 dark:text-white">{c.author}</h5>
                                    <span className="text-[10px] text-slate-500 font-medium">• {c.date}</span>
                                    {isEdited && (
                                      <span className="text-[10px] text-slate-400 dark:text-slate-500 italic">
                                        (edited)
                                      </span>
                                    )}
                                  </div>

                                  {/* Comment Actions (Edit / Delete) - STRICTLY OWNER ONLY */}
                                  {isOwner && editingCommentId !== c.id && (
                                    <div className="flex items-center gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                      <button
                                        type="button"
                                        onClick={() => handleStartEdit(c)}
                                        className="p-1 text-slate-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                                        title="Edit comment"
                                        aria-label="Edit comment"
                                      >
                                        <FaEdit size={11} />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setCommentToDelete(c)}
                                        className="p-1 text-slate-400 hover:text-rose-500 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                                        title="Delete comment"
                                        aria-label="Delete comment"
                                      >
                                        <FaTrash size={10} />
                                      </button>
                                    </div>
                                  )}
                                </div>

                                {editingCommentId === c.id ? (
                                  <div className="mt-2 space-y-2">
                                    <textarea
                                      value={editCommentText}
                                      onChange={(e) => setEditCommentText(e.target.value)}
                                      rows={2}
                                      className="w-full bg-slate-50 dark:bg-slate-950 border border-blue-500 rounded-xl p-2.5 text-xs text-gray-900 dark:text-white focus:outline-none"
                                    />
                                    <div className="flex items-center gap-2">
                                      <button
                                        type="button"
                                        onClick={() => handleSaveEdit(c.id)}
                                        disabled={updatingComment}
                                        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-bold text-[11px] rounded-lg flex items-center gap-1 transition-all"
                                      >
                                        <FaCheck size={10} />
                                        <span>{updatingComment ? "Saving..." : "Save"}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={handleCancelEdit}
                                        className="px-3 py-1 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px] rounded-lg flex items-center gap-1 transition-all"
                                      >
                                        <FaTimes size={10} />
                                        <span>Cancel</span>
                                      </button>
                                    </div>
                                  </div>
                                ) : (
                                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed font-light">
                                    {c.comment}
                                  </p>
                                )}
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center bg-slate-100/50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl">
                      <p className="text-xs text-slate-500 italic">No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>

                {/* Delete Confirmation Modal */}
                {commentToDelete && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 max-w-sm w-full shadow-2xl space-y-4">
                      <div className="flex items-center gap-3 text-rose-500">
                        <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center flex-shrink-0">
                          <FaTrash size={16} />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">Delete Comment?</h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400">This action cannot be undone.</p>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl line-clamp-3 italic">
                        "{commentToDelete.comment}"
                      </p>

                      <div className="flex items-center justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setCommentToDelete(null)}
                          disabled={deletingComment}
                          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold rounded-xl transition-all"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleConfirmDelete}
                          disabled={deletingComment}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5"
                        >
                          <FaTrash size={11} />
                          <span>{deletingComment ? "Deleting..." : "Delete"}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </section>
            </main>
          </>
        )}

        <BackToTop />
        <Footer />
      </div>
    </PageTransition>
  );
};

export default BlogDetailPage;
