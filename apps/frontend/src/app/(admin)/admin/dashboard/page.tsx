'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { useAnalyticsSummary } from '@/lib/hooks/useAdmin';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useLanguage } from '@/lib/i18n';
import { langToLocale } from '@/lib/utils';
import { s } from './page.styled';
import { STATUS_LABELS, PIE_COLORS, DELIVERY_LABELS } from '@/lib/constants/order';
import { StatsSection } from './StatsSection';


const OrdersByStatusCard = dynamic(
  () => import('./OrdersByStatusCard').then(m => ({ default: m.OrdersByStatusCard })),
  { ssr: false },
);
const TopProductsCard = dynamic(
  () => import('./TopProductsCard').then(m => ({ default: m.TopProductsCard })),
  { ssr: false },
);
const RevenueChart = dynamic(
  () => import('./RevenueChart').then(m => ({ default: m.RevenueChart })),
  { ssr: false },
);
const RevenueByCategoryCard = dynamic(
  () => import('./RevenueByCategoryCard').then(m => ({ default: m.RevenueByCategoryCard })),
  { ssr: false },
);
const DeliveryMethodCard = dynamic(
  () => import('./DeliveryMethodCard').then(m => ({ default: m.DeliveryMethodCard })),
  { ssr: false },
);
const RatingDistributionCard = dynamic(
  () => import('./RatingDistributionCard').then(m => ({ default: m.RatingDistributionCard })),
  { ssr: false },
);
const AovTrendChart = dynamic(
  () => import('./AovTrendChart').then(m => ({ default: m.AovTrendChart })),
  { ssr: false },
);
const LowStockCard = dynamic(
  () => import('./LowStockCard').then(m => ({ default: m.LowStockCard })),
  { ssr: false },
);


const DashboardPage = () => {
  const { data: summary, error: queryError, isLoading } = useAnalyticsSummary();
  const { t, lang } = useLanguage();
  const breadcrumbs = useMemo(() => [{ label: t('admin.dashboard.title') }], [t]);
  const error = queryError ? t('admin.dashboard.loadError') : null;

  const revenueChartData = useMemo(() => {
    if (!summary) return [];
    return summary.revenueByDay.map(({ date, revenue }) => ({
      date: new Date(date).toLocaleDateString(langToLocale(lang), { day: 'numeric', month: 'short' }),
      revenue,
    }));
  }, [summary, lang]);

  const pieData = useMemo(() => {
    if (!summary) return [];
    return summary.ordersByStatus
      .filter(({ count }) => count > 0)
      .map(({ status, count }) => ({
        name: STATUS_LABELS[status] ?? status,
        value: count,
        color: PIE_COLORS[status] ?? '#94a3b8',
      }));
  }, [summary]);

  const aovChartData = useMemo(() => {
    if (!summary) return [];
    return summary.aovByDay.map(({ date, aov }) => ({
      date: new Date(date).toLocaleDateString(langToLocale(lang), { day: 'numeric', month: 'short' }),
      aov,
    }));
  }, [summary, lang]);

  const deliveryData = useMemo(() => {
    if (!summary) return [];
    return summary.deliveryMethodDistribution.map(({ method, count }) => ({
      method,
      label: DELIVERY_LABELS[method] ?? method,
      count,
    }));
  }, [summary]);

  if (error) {
    return (
      <div className={s.page}>
        <Breadcrumbs items={breadcrumbs} />
        <p className={s.errorText}>{error}</p>
      </div>
    );
  }

  if (isLoading || !summary) {
    return (
      <div className={s.page}>
        <Breadcrumbs items={breadcrumbs} />
        <div className={s.statsGrid}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className={s.statsSkeleton} />
          ))}
        </div>
        <div className={s.chartsGrid}>
          <div className={s.chartSkeleton} />
          <div className={s.chartSkeleton} />
        </div>
      </div>
    );
  }

  return (
    <div className={s.page}>
      <Breadcrumbs items={breadcrumbs} />
      <StatsSection summary={summary} />

      <div className={s.chartsGrid}>
        <OrdersByStatusCard ordersByStatus={summary.ordersByStatus} pieData={pieData} />
        <TopProductsCard topProducts={summary.topProducts} />
      </div>

      <div className={s.chartsRow2}>
        <RevenueByCategoryCard revenueByCategory={summary.revenueByCategory} />
        <div className={s.miniChartsStack}>
          <DeliveryMethodCard data={deliveryData} />
          <RatingDistributionCard data={summary.ratingDistribution} />
        </div>
      </div>

      <RevenueChart chartData={revenueChartData} />
      <AovTrendChart chartData={aovChartData} />
      <LowStockCard products={summary.lowStockProducts} />
    </div>
  );
};

export default DashboardPage;
