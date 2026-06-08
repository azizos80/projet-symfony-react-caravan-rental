<?php

namespace App\Controller\Api;

use App\Entity\Caravan;
use App\Entity\Maintenance;
use App\Entity\Reservation;
use App\Entity\User;
use App\Repository\CaravanRepository;
use App\Repository\MaintenanceRepository;
use App\Repository\ReservationRepository;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/admin')]
class AdminController extends AbstractController
{
    private function normalizeVehicleType(?string $type): string
    {
        return [
            'van_amenage' => 'Van aménagé',
            'Van aménagé' => 'Van aménagé',
            'grand_camping_car' => 'Grand capucine',
            'Grand camping-car' => 'Grand capucine',
            'Grand capucine' => 'Grand capucine',
            'caravane_classique' => 'Caravane classique',
            'Caravane classique' => 'Caravane classique',
            'cellule_amovible' => 'Cellule amovible',
            'Cellule amovible' => 'Cellule amovible',
        ][$type ?? ''] ?? ($type ?: 'Caravane classique');
    }

    private function normalizeCountry(?string $country): string
    {
        return [
            'TN' => 'Tunisie',
            'DZ' => 'Algérie',
            'MA' => 'Maroc',
            'Tunisie' => 'Tunisie',
            'Algérie' => 'Algérie',
            'Maroc' => 'Maroc',
        ][$country ?? ''] ?? ($country ?: 'Tunisie');
    }

    #[Route('/stats', name: 'api_admin_stats', methods: ['GET'])]
    public function stats(
        CaravanRepository $caravanRepo,
        ReservationRepository $resRepo,
        UserRepository $userRepo
    ): JsonResponse {
        $activeBookings = count($resRepo->createQueryBuilder('r')
            ->andWhere('r.statut IN (:statuses)')
            ->setParameter('statuses', ['en_attente', 'confirmee'])
            ->getQuery()
            ->getResult());
        $totalRevenue = $resRepo->getTotalRevenue();
        
        // Mocking site gains (15% commission)
        $siteGains = $totalRevenue * 0.15;

        return $this->json([
            'total_caravans' => $caravanRepo->count([]),
            'active_bookings' => $activeBookings,
            'total_users' => $userRepo->count([]),
            'site_gains' => round($siteGains, 2),
        ]);
    }

    #[Route('/caravans', name: 'api_admin_caravans', methods: ['GET'])]
    public function listCaravans(CaravanRepository $repository): JsonResponse
    {
        // Reuse transform from CaravanController or implement here
        $caravans = $repository->findAll();
        $data = array_map(function($c) {
            return [
                'id' => $c->getId(),
                'titre_annonce' => $c->getName(),
                'type' => $this->normalizeVehicleType($c->getVehicleType()),
                'ville' => $c->getCity(),
                'pays' => $this->normalizeCountry($c->getCountry()),
                'prix_par_jour' => (float)$c->getPricePerDay(),
                'photo_principale' => $c->getImageUrl(),
                'status' => $c->getStatus(),
            ];
        }, $caravans);
        return $this->json($data);
    }

    #[Route('/reservations', name: 'api_admin_reservations', methods: ['GET'])]
    public function listReservations(ReservationRepository $repository): JsonResponse
    {
        $reservations = $repository->findAll();
        $data = array_map(function($r) {
            return [
                'id' => $r->getId(),
                'client_name' => $r->getClient()->getFullName(),
                'caravane_titre' => $r->getCaravan()->getName(),
                'date_debut' => $r->getDateDebut()->format('Y-m-d'),
                'date_fin' => $r->getDateFin()->format('Y-m-d'),
                'prix_total' => (float)$r->getPrixTotal(),
                'status' => $r->getStatut(),
            ];
        }, $reservations);
        return $this->json($data);
    }

    #[Route('/users', name: 'api_admin_users', methods: ['GET'])]
    public function listUsers(UserRepository $repository): JsonResponse
    {
        $users = $repository->findAll();
        $data = array_map(function($u) {
            return [
                'id' => $u->getId(),
                'nom_complet' => $u->getFullName(),
                'email' => $u->getEmail(),
                'telephone' => $u->getPhone(),
                'role' => $u->getRole(),
                'date_inscription' => $u->getCreatedAt() ? $u->getCreatedAt()->format('Y-m-d') : null,
            ];
        }, $users);
        return $this->json($data);
    }

    #[Route('/maintenance', name: 'api_admin_maintenance', methods: ['GET'])]
    public function listMaintenance(MaintenanceRepository $repository): JsonResponse
    {
        $maintenances = $repository->findAllOrderedByDate();
        $data = array_map(function($m) {
            return [
                'id' => $m->getId(),
                'caravane_id' => $m->getCaravan()->getId(),
                'caravane_titre' => $m->getCaravan()->getName(),
                'date_maintenance' => $m->getDate()->format('Y-m-d'),
                'type_intervention' => $m->getType(),
                'cout' => (float)$m->getCost(),
                'commentaires' => $m->getComments(),
                'status' => $m->getStatus(),
            ];
        }, $maintenances);
        return $this->json($data);
    }

    #[Route('/maintenance', name: 'api_admin_maintenance_create', methods: ['POST'])]
    public function createMaintenance(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $data = json_decode($request->getContent(), true);
        $caravan = $em->getRepository(Caravan::class)->find($data['caravane_id']);

        if (!$caravan) {
            return $this->json(['error' => 'Caravane non trouvée'], 404);
        }

        $maintenance = new Maintenance();
        $maintenance->setCaravan($caravan)
            ->setDate(new \DateTimeImmutable($data['date'] ?? 'now'))
            ->setType($data['type'])
            ->setCost((string)$data['cost'])
            ->setComments($data['commentaires'] ?? '')
            ->setStatus('termine');

        $em->persist($maintenance);
        $em->flush();

        return $this->json(['success' => true]);
    }
}
