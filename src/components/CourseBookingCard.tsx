import { ArrowRight, Lock, MapPin } from "lucide-react";
import { Course, formatPrice } from "../data/courses";
import { formatLocationSummary } from "../data/locations";
import { getTrackImage } from "../lib/trackImage";
import { useCanPayOnline } from "../lib/payments";
import { Button } from "./ui/button";

interface CourseBookingCardProps {
  course: Course;
  onRegister: () => void;
  onPay?: () => void;
}

export const CourseBookingCard = ({ course, onRegister, onPay }: CourseBookingCardProps) => {
  const canPay = useCanPayOnline(course) && Boolean(onPay);

  return (
    <div className="rounded-3xl overflow-hidden border border-white/10 bg-gray-900 shadow-2xl">
      {/* Image */}
      <div className="relative h-56 sm:h-64">
        <img
          src={getTrackImage(course.track)}
          alt={course.track}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Body */}
      <div className="p-6 sm:p-7">
        <span className="inline-block rounded-full border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-white whitespace-nowrap mb-3">
          {course.levels.join(" – ")}
        </span>

        <h3 className="text-2xl font-bold text-white leading-tight mb-3">
          {course.title}
        </h3>

        <p className="text-gray-400 mb-2">
          {course.duration} • {course.track}
        </p>

        <p className="flex items-center gap-1.5 text-gray-400 mb-4">
          <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
          {formatLocationSummary(course.locations)}
        </p>

        <p className="text-gray-400 leading-relaxed mb-6 line-clamp-3">
          {course.overview}
        </p>

        <div className="flex items-center justify-between gap-4 pt-5 border-t border-white/10">
          <div>
            <div className="text-2xl font-bold text-white">{formatPrice(course.priceNgn)}</div>
            <div className="text-sm text-gray-400">Includes certificate of completion</div>
          </div>

          <Button
            variant="secondary"
            onClick={onRegister}
            className="bg-white text-gray-900 border-transparent hover:bg-gray-100 hover:-translate-y-0.5 flex-shrink-0"
          >
            Register
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>

        {canPay && (
          <Button
            onClick={onPay}
            className="w-full mt-5 bg-emerald-500 border-transparent text-white hover:bg-emerald-600"
          >
            <Lock className="w-4 h-4" />
            Pay {formatPrice(course.priceNgn)} now
          </Button>
        )}
      </div>
    </div>
  );
};
