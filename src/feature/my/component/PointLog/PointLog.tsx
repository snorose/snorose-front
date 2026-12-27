import { forwardRef } from 'react';

import {
  IconMultiHeartMinusCircle,
  IconMultiHeartPlusCircle,
} from '@snorose/icons';
import { format } from 'date-fns';

import { POINT_CATEGORY_KOREAN_ENUM } from '@/feature/attendance/constant';

import type { PointLogEntry } from '@/apis';

import styles from './PointLog.module.css';

const PointLog = forwardRef<HTMLLIElement, { log: PointLogEntry }>(
  function PointLog({ log }, ref) {
    const { difference, category, createdAt, sourceDetail } = log;

    return (
      <li ref={ref} className={styles.pointBox}>
        <div className={styles.pointIconContentWrapper}>
          {difference > 0 ? (
            <IconMultiHeartPlusCircle
              className={styles.pointIcon}
              width={40}
              height={41}
              role='img'
              focusable='false'
              aria-label='포인트 증가'
            />
          ) : (
            <IconMultiHeartMinusCircle
              className={styles.pointIcon}
              width={40}
              height={40}
              role='img'
              focusable='false'
              aria-label='포인트 감소'
            />
          )}
          <div className={styles.pointContent}>
            <h2
              className={`${styles.pointTitle} ${difference < 0 ? styles.negative : ''}`}
            >
              {POINT_CATEGORY_KOREAN_ENUM[category]}
            </h2>
            {sourceDetail && (
              <span className={styles.pointDescription}>{sourceDetail}</span>
            )}
            <span className={styles.pointDate}>
              {format(new Date(createdAt), 'yyyy.MM.dd HH:mm:ss')}
            </span>
          </div>
        </div>
        <span
          className={`${styles.chargePoint} ${difference < 0 ? styles.negative : ''}`}
        >
          {`${difference > 0 ? '+' : ''}${difference.toLocaleString()}`}
        </span>
      </li>
    );
  }
);

export default PointLog;
