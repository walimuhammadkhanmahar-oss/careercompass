import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { api } from '../../services/api';
import { getCategorySlug, MESSAGES } from '../../constants';
import OpportunityDetailView from '../../components/opportunities/OpportunityDetailView';
import OpportunityCard from '../../components/opportunities/OpportunityCard';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

export default function OpportunityDetailPage() {
  const { slug } = useParams();
  const [opportunity, setOpportunity] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError('');
    setNotFound(false);
    try {
      const res = await api.getOpportunityDetail(slug);
      setOpportunity(res.data);
      setRelated(res.related || []);
    } catch (err) {
      if (err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadDetail();
    window.scrollTo({ top: 0 });
  }, [loadDetail]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <LoadingState cards={0} />
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState
          title="Opportunity Unavailable"
          message={MESSAGES.NOT_FOUND}
          action={
            <Link
              to="/"
              className="rounded-xl bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-700"
            >
              Return to Home
            </Link>
          }
        />
      </div>
    );
  }

  if (error || !opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={error || MESSAGES.NETWORK_ERROR} onRetry={loadDetail} />
      </div>
    );
  }

  const catSlug = getCategorySlug(opportunity.category);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-brand-900">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <Link to={`/category/${catSlug}`} className="hover:text-brand-900">
            {opportunity.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="max-w-[260px] truncate text-slate-800">{opportunity.title}</span>
        </nav>

        <Link
          to={`/category/${catSlug}`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-900 hover:text-accent-600"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to {opportunity.category}</span>
        </Link>
      </div>

      <OpportunityDetailView opportunity={opportunity} />

      {/* Related Opportunities */}
      {related.length > 0 && (
        <section className="mt-12 border-t border-slate-200 pt-10">
          <h2 className="mb-5 text-xl font-extrabold text-brand-950">More in {opportunity.category}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <OpportunityCard key={item._id} opportunity={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
