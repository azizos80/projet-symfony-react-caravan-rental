<?php

namespace App\Controller\Api;

use App\Entity\Caravan;
use App\Entity\Reservation;
use App\Entity\User;
use App\Repository\ReservationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/reservations')]
class ReservationController extends AbstractController
{
    private function transformToFrontend(Reservation $reservation): array
    {
        $caravan = $reservation->getCaravan();
        return [
            'id' => $reservation->getId(),
            'caravane_id' => $caravan->getId(),
            'caravane' => [
                'id' => $caravan->getId(),
                'titre_annonce' => $caravan->getName(),
                'photo_principale' => $caravan->getImageUrl(),
                'ville' => $caravan->getCity(),
                'pays' => $caravan->getCountry(),
            ],
            'date_debut' => $reservation->getDateDebut()->format('Y-m-d'),
            'date_fin' => $reservation->getDateFin()->format('Y-m-d'),
            'prix_total' => (float)$reservation->getPrixTotal(),
            'status' => $reservation->getStatut(),
            'created_at' => $reservation->getCreatedAt()->format('c'),
        ];
    }

    #[Route('/me', name: 'api_reservations_me', methods: ['GET'])]
    public function myBookings(Request $request, ReservationRepository $repository, EntityManagerInterface $em): JsonResponse
    {
        // Simple auth mock using header for now
        $token = $request->headers->get('Authorization');
        if (!$token || !str_starts_with($token, 'token-')) {
            return $this->json(['error' => 'Non authentifié'], 401);
        }

        $userId = (int)explode('-', $token)[1];
        $user = $em->getRepository(User::class)->find($userId);

        if (!$user) {
            return $this->json(['error' => 'Utilisateur non trouvé'], 404);
        }

        $reservations = $repository->findBy(['client' => $user]);
        $data = array_map([$this, 'transformToFrontend'], $reservations);
        return $this->json($data);
    }

    #[Route('', name: 'api_reservations_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, ReservationRepository $reservationRepository): JsonResponse
    {
        $token = $request->headers->get('Authorization');
        if (!$token || !str_starts_with($token, 'token-')) {
            return $this->json(['error' => 'Non authentifié'], 401);
        }

        $userId = (int)explode('-', $token)[1];
        $user = $em->getRepository(User::class)->find($userId);

        if (!$user) {
            return $this->json(['error' => 'Utilisateur non trouvé'], 404);
        }

        $data = json_decode($request->getContent(), true);
        $caravan = $em->getRepository(Caravan::class)->find($data['caravane_id'] ?? null);

        if (!$caravan) {
            return $this->json(['error' => 'Caravane non trouvée'], 404);
        }

        if ($caravan->getStatus() !== 'disponible') {
            return $this->json(['error' => 'Cette caravane n\'est pas disponible'], 400);
        }

        if (empty($data['date_debut']) || empty($data['date_fin'])) {
            return $this->json(['error' => 'Dates de réservation manquantes'], 400);
        }

        $startDate = new \DateTime($data['date_debut']);
        $endDate = new \DateTime($data['date_fin']);

        if ($endDate <= $startDate) {
            return $this->json(['error' => 'La date de fin doit être après la date de début'], 400);
        }

        if ($reservationRepository->hasOverlap($caravan->getId(), $startDate, $endDate)) {
            return $this->json(['error' => 'Cette période est déjà réservée'], 409);
        }

        $days = $startDate->diff($endDate)->days;
        $priceTotal = $days * (float) $caravan->getPricePerDay();

        $reservation = new Reservation();
        $reservation->setClient($user)
            ->setCaravan($caravan)
            ->setDateDebut($startDate)
            ->setDateFin($endDate)
            ->setPrixTotal((string)$priceTotal)
            ->setStatut('en_attente');

        $em->persist($reservation);
        $em->flush();

        return $this->json($this->transformToFrontend($reservation));
    }
}
