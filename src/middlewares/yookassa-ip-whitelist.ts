import { Request, Response, NextFunction } from 'express';
import ipaddr from 'ipaddr.js';
import { logger } from '../logger';
import { BadRequestError } from '../errors/bad-request-error';

const YOOKASSA_IP_RANGES = [
  '185.71.76.0/27',
  '185.71.77.0/27',
  '77.75.153.0/25',
  '77.75.156.11/32',
  '77.75.156.35/32',
  '77.75.154.128/25',
  '2a02:5180::/32',
];

function isIpAllowed(ip: string): boolean {
  try {
    const addr = ipaddr.parse(ip);

    return YOOKASSA_IP_RANGES.some(range => {
      const [rangeIp, prefix] = range.split('/');
      const parsedRangeIp = ipaddr.parse(rangeIp);
      return addr.match(parsedRangeIp, Number(prefix));
    });
  } catch {
    return false;
  }
}

export const yookassaIpWhitelist = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const forwardedFor = req.headers['x-forwarded-for'];
  const ip =
    typeof forwardedFor === 'string'
      ? forwardedFor.split(',')[0].trim()
      : req.socket.remoteAddress;

  if (!ip || !isIpAllowed(ip)) {
    logger.warn('YooKassa webhook rejected by IP', { ip });
    throw new BadRequestError('Invalid webhook source');
  }

  next();
};
