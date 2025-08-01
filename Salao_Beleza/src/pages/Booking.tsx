import { BookingForm } from "@/components/forms/BookingForm";

const Booking = () => {
  return (
    <div className="bg-[#F3E7EE80] flex flex-col">
      <div className="container max-w-3xl m-auto p-5 xl:p-30 md:p-30 md:min-w-200 xl:min-w-230 ">
        <BookingForm />
      </div>
    </div>
  );
};

export default Booking;