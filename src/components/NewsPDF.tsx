import React from 'react';
import { Document, Page, Text, View, StyleSheet, Link, Image } from '@react-pdf/renderer';
import { format } from 'date-fns';
import { NewsArticle } from '@/types/news';

const styles = StyleSheet.create({
  page: {
    padding: 30,
    backgroundColor: '#ffffff',
    position: 'relative',
  },
  banner: {
    marginBottom: 20,
    padding: 10,
    backgroundColor: '#f3f4f6',
    borderRadius: 5,
  },
  bannerText: {
    fontSize: 12,
    color: '#374151',
    textAlign: 'center',
  },
  section: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    marginBottom: 10,
    color: '#111827',
  },
  subtitle: {
    fontSize: 18,
    marginBottom: 8,
    color: '#374151',
  },
  newsItem: {
    marginBottom: 15,
    padding: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 5,
  },
  newsTitle: {
    fontSize: 14,
    marginBottom: 5,
    color: '#1f2937',
  },
  newsDate: {
    fontSize: 10,
    color: '#6b7280',
    marginBottom: 5,
  },
  newsDescription: {
    fontSize: 12,
    color: '#4b5563',
    marginBottom: 5,
  },
  link: {
    fontSize: 10,
    color: '#2563eb',
    textDecoration: 'underline',
  },
  sentiment: {
    fontSize: 12,
    marginTop: 5,
  },
  analysisPositive: {
    fontSize: 12,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f0fdf4', // bg-green-50
    borderRadius: 4,
  },
  analysisNegative: {
    fontSize: 12,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#fef2f2', // bg-red-50
    borderRadius: 4,
  },
  analysisNeutral: {
    fontSize: 12,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f9fafb', // bg-gray-50
    borderRadius: 4,
  },
  analysisBusinessImpact: {
    fontSize: 12,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#eff6ff', // bg-blue-50
    borderRadius: 4,
  },
  analysisMarketImpact: {
    fontSize: 12,
    marginTop: 10,
    padding: 8,
    backgroundColor: '#f5f3ff', // bg-purple-50
    borderRadius: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    textAlign: 'center',
    paddingTop: 10,
  },
  pageNumber: {
    fontSize: 10,
    color: '#6b7280',
  },
});

interface AnalysisPoint {
  impact?: string;
  observation?: string;
  confidence: "High" | "Medium" | "Low";
  cause?: string;
  effect?: string;
}

interface NewsPDFProps {
  companyName: string;
  news: NewsArticle[];
  analysis: {
    positivePoints: AnalysisPoint[];
    negativePoints: AnalysisPoint[];
    neutralPoints: AnalysisPoint[];
    businessImpact: AnalysisPoint[];
    marketImpact: AnalysisPoint[];
  };
}

export const NewsPDFDocument: React.FC<NewsPDFProps> = ({ companyName, news, analysis }) => (
  <Document>
    <Page size="A4" style={styles.page}>
      <View style={styles.banner}>
        <Text style={styles.bannerText}>
          This summary was generated based on recent news articles and AI-generated analysis for enabling business intelligence.
          Generated on {format(new Date(), 'MMMM dd, yyyy')}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.title}>{companyName} - News Analysis</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>AI Analysis Summary</Text>
        
        {/* Sentiment Analysis */}
        <View style={[styles.analysisPositive, { marginBottom: 10 }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>Positive Points</Text>
          {analysis.positivePoints.map((point, index) => (
            <View key={index}>
              <Text style={{ marginBottom: 3 }}>• {point.impact} ({point.confidence} confidence)</Text>
              {(point.cause || point.effect) && (
                <View style={{ marginLeft: 10 }}>
                  {point.cause && <Text style={{ fontSize: 10 }}>Cause: {point.cause}</Text>}
                  {point.effect && <Text style={{ fontSize: 10 }}>Effect: {point.effect}</Text>}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={[styles.analysisNegative, { marginBottom: 10 }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>Negative Points</Text>
          {analysis.negativePoints.map((point, index) => (
            <View key={index}>
              <Text style={{ marginBottom: 3 }}>• {point.impact} ({point.confidence} confidence)</Text>
              {(point.cause || point.effect) && (
                <View style={{ marginLeft: 10 }}>
                  {point.cause && <Text style={{ fontSize: 10 }}>Cause: {point.cause}</Text>}
                  {point.effect && <Text style={{ fontSize: 10 }}>Effect: {point.effect}</Text>}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={[styles.analysisNeutral, { marginBottom: 10 }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>Neutral Observations</Text>
          {analysis.neutralPoints.map((point, index) => (
            <View key={index}>
              <Text style={{ marginBottom: 3 }}>• {point.observation} ({point.confidence} confidence)</Text>
            </View>
          ))}
        </View>

        {/* Impact Analysis */}
        <View style={[styles.analysisBusinessImpact, { marginBottom: 10 }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>Business Impact</Text>
          {analysis.businessImpact.map((point, index) => (
            <View key={index}>
              <Text style={{ marginBottom: 3 }}>• {point.impact} ({point.confidence} confidence)</Text>
              {(point.cause || point.effect) && (
                <View style={{ marginLeft: 10 }}>
                  {point.cause && <Text style={{ fontSize: 10 }}>Cause: {point.cause}</Text>}
                  {point.effect && <Text style={{ fontSize: 10 }}>Effect: {point.effect}</Text>}
                </View>
              )}
            </View>
          ))}
        </View>

        <View style={[styles.analysisMarketImpact, { marginBottom: 10 }]}>
          <Text style={{ fontSize: 14, fontWeight: 'bold', marginBottom: 5 }}>Market Impact</Text>
          {analysis.marketImpact.map((point, index) => (
            <View key={index}>
              <Text style={{ marginBottom: 3 }}>• {point.impact} ({point.confidence} confidence)</Text>
              {(point.cause || point.effect) && (
                <View style={{ marginLeft: 10 }}>
                  {point.cause && <Text style={{ fontSize: 10 }}>Cause: {point.cause}</Text>}
                  {point.effect && <Text style={{ fontSize: 10 }}>Effect: {point.effect}</Text>}
                </View>
              )}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.subtitle}>Recent News Articles</Text>
        {news.map((item, index) => (
          <View key={index} style={styles.newsItem}>
            <Text style={styles.newsTitle}>{item.title}</Text>
            <Text style={styles.newsDate}>
              {format(new Date(item.publishedAt), 'MMMM dd, yyyy')}
            </Text>
            <Text style={styles.newsDescription}>{item.description}</Text>
            <Link style={styles.link} src={item.url}>
              Read full article
            </Link>
            {item.sentiment && (
              <Text style={styles.sentiment}>
                Sentiment: {item.sentiment}
              </Text>
            )}
          </View>
        ))}
      </View>

      <View style={styles.footer} fixed>
        <Text style={styles.pageNumber} render={({ pageNumber, totalPages }) => (
          `Page ${pageNumber} of ${totalPages}`
        )} />
      </View>
    </Page>
  </Document>
);