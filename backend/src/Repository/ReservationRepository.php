<?php

namespace App\Repository;

use App\Entity\Reservation;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class ReservationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Reservation::class);
    }

    public function findByClient(int $clientId): array
    {
        return $this->createQueryBuilder('r')
            ->andWhere('r.client = :clientId')
            ->setParameter('clientId', $clientId)
            ->orderBy('r.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }

    public function findByCaravan(int $caravanId): array
    {
        return $this->createQueryBuilder('r')
            ->andWhere('r.caravan = :caravanId')
            ->setParameter('caravanId', $caravanId)
            ->andWhere('r.statut != :cancelled')
            ->setParameter('cancelled', 'annulee')
            ->orderBy('r.dateDebut', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function hasOverlap(int $caravanId, \DateTimeInterface $start, \DateTimeInterface $end): bool
    {
        $count = $this->createQueryBuilder('r')
            ->select('COUNT(r.id)')
            ->andWhere('r.caravan = :caravanId')
            ->andWhere('r.statut != :cancelled')
            ->andWhere('r.dateDebut < :endDate')
            ->andWhere('r.dateFin > :startDate')
            ->setParameter('caravanId', $caravanId)
            ->setParameter('cancelled', 'annulee')
            ->setParameter('startDate', $start)
            ->setParameter('endDate', $end)
            ->getQuery()
            ->getSingleScalarResult();

        return (int) $count > 0;
    }

    public function getTotalRevenue(): float
    {
        $result = $this->createQueryBuilder('r')
            ->select('SUM(r.prixTotal) as total')
            ->andWhere("r.statut != 'annulee'")
            ->getQuery()
            ->getSingleScalarResult();
        return (float)($result ?? 0);
    }
}
